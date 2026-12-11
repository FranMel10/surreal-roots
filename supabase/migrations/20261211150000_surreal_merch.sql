-- Surreal Merch: catálogo, variantes, pedidos y envío propios.
-- No altera products, orders ni el webhook de café, salvo que el identificador
-- de Wompi empiece por "merch-" (eso lo resuelve la app, no este SQL).

create table public.merch_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.merch_products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  price numeric(10,2) not null check (price >= 0),
  compare_at_price numeric(10,2) check (compare_at_price is null or compare_at_price >= 0),
  category_id uuid references public.merch_categories (id),
  main_image text,
  status text not null default 'draft' check (status in ('draft', 'active', 'archived')),
  is_featured boolean not null default false,
  is_limited_edition boolean not null default false,
  badge text,
  sku text,
  has_variants boolean not null default false,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  option_definitions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index merch_products_category_id_idx on public.merch_products (category_id);
create index merch_products_status_idx on public.merch_products (status);

create table public.merch_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.merch_products (id) on delete cascade,
  sku text,
  options jsonb not null default '{}'::jsonb,
  price_override numeric(10,2) check (price_override is null or price_override >= 0),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (product_id, options)
);

create index merch_variants_product_id_idx on public.merch_variants (product_id);

create table public.merch_product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.merch_products (id) on delete cascade,
  image_url text not null,
  storage_path text,
  alt_text text,
  display_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create index merch_product_images_product_id_idx
  on public.merch_product_images (product_id, display_order);

create unique index merch_product_images_one_primary
  on public.merch_product_images (product_id)
  where is_primary;

create table public.merch_settings (
  id smallint primary key default 1 check (id = 1),
  shipping_cost numeric(10,2) not null default 0 check (shipping_cost >= 0),
  updated_at timestamptz not null default now()
);

insert into public.merch_settings (id, shipping_cost) values (1, 0);

create sequence public.merch_order_number_seq;

create table public.merch_orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers (id),
  order_number text not null unique default ('SM-' || lpad(nextval('public.merch_order_number_seq')::text, 5, '0')),
  subtotal numeric(10,2) not null check (subtotal >= 0),
  shipping_cost numeric(10,2) not null check (shipping_cost >= 0),
  total numeric(10,2) not null check (total >= 0),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed')),
  order_status text not null default 'pending' check (order_status in ('pending', 'confirmed', 'shipped', 'cancelled')),
  payment_reference text,
  wompi_transaction_id text,
  identificador_enlace_comercio text,
  id_enlace_wompi text,
  contact_phone text check (contact_phone is null or contact_phone ~ '^[267][0-9]{7}$'),
  shipping_address jsonb not null default '{}'::jsonb,
  terms_accepted_at timestamptz,
  stock_held boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index merch_orders_customer_created_idx on public.merch_orders (customer_id, created_at desc);
create index merch_orders_payment_idx on public.merch_orders (payment_status, created_at desc);
create unique index merch_orders_enlace_idx
  on public.merch_orders (identificador_enlace_comercio)
  where identificador_enlace_comercio is not null;
create unique index merch_orders_one_pending_per_customer
  on public.merch_orders (customer_id)
  where payment_status = 'pending';

create table public.merch_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.merch_orders (id) on delete cascade,
  product_id uuid references public.merch_products (id),
  variant_id uuid references public.merch_variants (id),
  product_name_snapshot text not null,
  variant_snapshot jsonb not null default '{}'::jsonb,
  unit_price numeric(10,2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  subtotal numeric(10,2) not null check (subtotal >= 0)
);

create index merch_order_items_order_id_idx on public.merch_order_items (order_id);
create index merch_order_items_product_id_idx on public.merch_order_items (product_id);
create index merch_order_items_variant_id_idx on public.merch_order_items (variant_id);

create or replace function public.merch_set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger merch_products_updated_at
  before update on public.merch_products
  for each row execute function public.merch_set_updated_at();

create trigger merch_variants_updated_at
  before update on public.merch_variants
  for each row execute function public.merch_set_updated_at();

create trigger merch_orders_updated_at
  before update on public.merch_orders
  for each row execute function public.merch_set_updated_at();

create trigger merch_settings_updated_at
  before update on public.merch_settings
  for each row execute function public.merch_set_updated_at();

-- Crea el pedido con precios y stock leídos en la base. El navegador no fija el total.
create or replace function public.create_merch_order(
  p_customer_id uuid,
  p_items jsonb,
  p_shipping jsonb,
  p_contact_phone text
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lines jsonb := '[]'::jsonb;
  v_shipping numeric(10,2);
  v_subtotal numeric(10,2) := 0;
  v_order_id uuid;
  v_order_number text;
  v_item jsonb;
  v_qty integer;
  v_product_id uuid;
  v_variant_id uuid;
  v_price numeric(10,2);
  v_name text;
  v_status text;
  v_has_variants boolean;
  v_override numeric(10,2);
  v_stock integer;
  v_options jsonb;
  v_active boolean;
  v_unit numeric(10,2);
  v_keys text[] := '{}';
  v_key text;
begin
  if p_customer_id is null then
    raise exception 'customer required';
  end if;

  if p_contact_phone is null or p_contact_phone !~ '^[267][0-9]{7}$' then
    raise exception 'invalid phone';
  end if;

  if jsonb_typeof(p_shipping) <> 'object'
    or length(btrim(coalesce(p_shipping->>'name', ''))) < 2
    or length(btrim(coalesce(p_shipping->>'line1', ''))) < 4
    or length(btrim(coalesce(p_shipping->>'municipality', ''))) < 2
    or length(btrim(coalesce(p_shipping->>'department', ''))) < 2 then
    raise exception 'invalid address';
  end if;

  if jsonb_typeof(p_items) <> 'array'
    or jsonb_array_length(p_items) < 1
    or jsonb_array_length(p_items) > 20 then
    raise exception 'invalid items';
  end if;

  if exists (
    select 1 from public.merch_orders
    where customer_id = p_customer_id and payment_status = 'pending'
  ) then
    raise exception 'pending order exists';
  end if;

  select shipping_cost into v_shipping from public.merch_settings where id = 1;
  if v_shipping is null then
    v_shipping := 0;
  end if;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::integer;
    if v_qty is null or v_qty < 1 or v_qty > 10 then
      raise exception 'invalid quantity';
    end if;

    v_product_id := (v_item->>'product_id')::uuid;
    if nullif(v_item->>'variant_id', '') is null then
      v_variant_id := null;
    else
      v_variant_id := (v_item->>'variant_id')::uuid;
    end if;

    v_key := v_product_id::text || ':' || coalesce(v_variant_id::text, '');
    if v_key = any (v_keys) then
      raise exception 'duplicate line';
    end if;
    v_keys := array_append(v_keys, v_key);

    select name, price, status, has_variants
      into v_name, v_price, v_status, v_has_variants
    from public.merch_products
    where id = v_product_id
    for update;

    if not found or v_status <> 'active' then
      raise exception 'product unavailable';
    end if;

    if v_has_variants then
      if v_variant_id is null then
        raise exception 'variant required';
      end if;

      select price_override, stock_quantity, options, is_active
        into v_override, v_stock, v_options, v_active
      from public.merch_variants
      where id = v_variant_id and product_id = v_product_id
      for update;

      if not found or v_active is not true then
        raise exception 'variant unavailable';
      end if;
      if v_stock < v_qty then
        raise exception 'insufficient stock';
      end if;

      v_unit := coalesce(v_override, v_price);
      update public.merch_variants
      set stock_quantity = stock_quantity - v_qty
      where id = v_variant_id;
    else
      if v_variant_id is not null then
        raise exception 'product has no variants';
      end if;

      select stock_quantity into v_stock
      from public.merch_products
      where id = v_product_id;

      if v_stock < v_qty then
        raise exception 'insufficient stock';
      end if;

      v_unit := v_price;
      v_options := '{}'::jsonb;
      update public.merch_products
      set stock_quantity = stock_quantity - v_qty
      where id = v_product_id;
    end if;

    v_lines := v_lines || jsonb_build_array(jsonb_build_object(
      'product_id', v_product_id,
      'variant_id', v_variant_id,
      'qty', v_qty,
      'unit_price', v_unit,
      'product_name', v_name,
      'variant_snapshot', coalesce(v_options, '{}'::jsonb)
    ));

    v_subtotal := v_subtotal + (v_unit * v_qty);
  end loop;

  if v_subtotal + v_shipping <= 0 then
    raise exception 'invalid total';
  end if;

  insert into public.merch_orders (
    customer_id,
    subtotal,
    shipping_cost,
    total,
    contact_phone,
    shipping_address,
    terms_accepted_at,
    stock_held
  ) values (
    p_customer_id,
    v_subtotal,
    v_shipping,
    v_subtotal + v_shipping,
    p_contact_phone,
    p_shipping,
    now(),
    true
  )
  returning id, order_number into v_order_id, v_order_number;

  insert into public.merch_order_items (
    order_id,
    product_id,
    variant_id,
    product_name_snapshot,
    variant_snapshot,
    unit_price,
    quantity,
    subtotal
  )
  select
    v_order_id,
    (line->>'product_id')::uuid,
    nullif(line->>'variant_id', '')::uuid,
    line->>'product_name',
    coalesce(line->'variant_snapshot', '{}'::jsonb),
    (line->>'unit_price')::numeric,
    (line->>'qty')::integer,
    (line->>'unit_price')::numeric * (line->>'qty')::integer
  from jsonb_array_elements(v_lines) as line;

  return jsonb_build_object(
    'id', v_order_id,
    'order_number', v_order_number,
    'subtotal', v_subtotal,
    'shipping_cost', v_shipping,
    'total', v_subtotal + v_shipping
  );
end;
$$;

create or replace function public.release_merch_order(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_payment text;
  v_held boolean;
  r record;
begin
  select payment_status, stock_held
    into v_payment, v_held
  from public.merch_orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'order not found';
  end if;

  if v_payment = 'paid' then
    raise exception 'paid order';
  end if;

  if v_held then
    for r in
      select product_id, variant_id, quantity
      from public.merch_order_items
      where order_id = p_order_id
    loop
      if r.variant_id is not null then
        update public.merch_variants
        set stock_quantity = stock_quantity + r.quantity
        where id = r.variant_id;
      elsif r.product_id is not null then
        update public.merch_products
        set stock_quantity = stock_quantity + r.quantity
        where id = r.product_id;
      end if;
    end loop;
  end if;

  update public.merch_orders
  set stock_held = false,
      payment_status = 'failed',
      order_status = 'cancelled'
  where id = p_order_id
    and payment_status <> 'paid';
end;
$$;

revoke all on function public.create_merch_order(uuid, jsonb, jsonb, text) from public;
revoke all on function public.release_merch_order(uuid) from public;

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'revoke all on function public.create_merch_order(uuid, jsonb, jsonb, text) from anon';
    execute 'revoke all on function public.release_merch_order(uuid) from anon';
    execute 'revoke all on function public.create_merch_order(uuid, jsonb, jsonb, text) from authenticated';
    execute 'revoke all on function public.release_merch_order(uuid) from authenticated';
    execute 'grant execute on function public.create_merch_order(uuid, jsonb, jsonb, text) to service_role';
    execute 'grant execute on function public.release_merch_order(uuid) to service_role';
  end if;
end $$;

alter table public.merch_categories enable row level security;
alter table public.merch_products enable row level security;
alter table public.merch_variants enable row level security;
alter table public.merch_product_images enable row level security;
alter table public.merch_orders enable row level security;
alter table public.merch_order_items enable row level security;
alter table public.merch_settings enable row level security;

create policy "public read active merch categories"
  on public.merch_categories for select
  using (is_active = true);

create policy "public read active merch products"
  on public.merch_products for select
  using (status = 'active');

create policy "public read active merch variants"
  on public.merch_variants for select
  using (
    is_active = true
    and exists (
      select 1 from public.merch_products p
      where p.id = merch_variants.product_id and p.status = 'active'
    )
  );

create policy "public read merch images"
  on public.merch_product_images for select
  using (
    exists (
      select 1 from public.merch_products p
      where p.id = merch_product_images.product_id and p.status = 'active'
    )
  );

insert into storage.buckets (id, name, public)
values ('merch-images', 'merch-images', true)
on conflict (id) do nothing;

create policy "Public read merch-images"
on storage.objects for select
using (bucket_id = 'merch-images');

-- Primera pieza: playera Surreal Club. Regular $20, oversized $22. Tallas M, L, XL.
-- Existencia inicial: 8 por variante. Se cambia desde el admin.
insert into public.merch_categories (id, name, slug, description, is_active, display_order)
values
  ('a1111111-1111-4111-8111-111111111111', 'Apparel', 'apparel', 'Playeras y piezas para vestir.', true, 1),
  ('a1111111-1111-4111-8111-111111111112', 'Accessories', 'accessories', null, true, 2),
  ('a1111111-1111-4111-8111-111111111113', 'Collectibles', 'collectibles', null, true, 3),
  ('a1111111-1111-4111-8111-111111111114', 'Limited Drops', 'limited-drops', null, true, 4);

insert into public.merch_products (
  id, name, slug, description, price, category_id, main_image, status,
  is_featured, is_limited_edition, badge, sku, has_variants, stock_quantity, option_definitions
) values (
  'b2222222-2222-4222-8222-222222222222',
  'Surreal Club Tee',
  'surreal-club-tee',
  'Playera negra. SURREAL CLUB al frente y el gato de tres ojos en una taza, atrás. Regular a $20. Oversized a $22. Tallas M, L y XL.',
  20,
  'a1111111-1111-4111-8111-111111111111',
  '/images/merch/surreal-club-studio.png',
  'active',
  true,
  false,
  'NEW DROP',
  'SR-TEE-CLUB',
  true,
  0,
  '[{"name":"Fit","values":["Regular","Oversized"]},{"name":"Size","values":["M","L","XL"]}]'::jsonb
);

insert into public.merch_variants (id, product_id, sku, options, price_override, stock_quantity, is_active)
values
  ('c3333333-3333-4333-8333-333333333331', 'b2222222-2222-4222-8222-222222222222', 'SR-TEE-REG-M', '{"Fit":"Regular","Size":"M"}', 20, 8, true),
  ('c3333333-3333-4333-8333-333333333332', 'b2222222-2222-4222-8222-222222222222', 'SR-TEE-REG-L', '{"Fit":"Regular","Size":"L"}', 20, 8, true),
  ('c3333333-3333-4333-8333-333333333333', 'b2222222-2222-4222-8222-222222222222', 'SR-TEE-REG-XL', '{"Fit":"Regular","Size":"XL"}', 20, 8, true),
  ('c3333333-3333-4333-8333-333333333334', 'b2222222-2222-4222-8222-222222222222', 'SR-TEE-OS-M', '{"Fit":"Oversized","Size":"M"}', 22, 8, true),
  ('c3333333-3333-4333-8333-333333333335', 'b2222222-2222-4222-8222-222222222222', 'SR-TEE-OS-L', '{"Fit":"Oversized","Size":"L"}', 22, 8, true),
  ('c3333333-3333-4333-8333-333333333336', 'b2222222-2222-4222-8222-222222222222', 'SR-TEE-OS-XL', '{"Fit":"Oversized","Size":"XL"}', 22, 8, true);

insert into public.merch_product_images (product_id, image_url, alt_text, display_order, is_primary)
values
  ('b2222222-2222-4222-8222-222222222222', '/images/merch/surreal-club-studio.png', 'Playera Surreal Club: arte, frente y espalda', 0, true),
  ('b2222222-2222-4222-8222-222222222222', '/images/merch/surreal-club-front.jpg', 'Playera negra Surreal Club', 1, false),
  ('b2222222-2222-4222-8222-222222222222', '/images/merch/surreal-club-market.jpg', 'Espalda de la playera Surreal Roots Coffee en la feria', 2, false);
