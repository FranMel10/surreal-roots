-- ============================================================
-- SURREAL ROOTS COFFEE — Schema (single-tenant)
-- App exclusiva de Surreal Roots. Sin multi-negocio: si en el
-- futuro se necesita, se agrega esa capa entonces, no antes.
-- ============================================================

create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ---------- LOCATIONS (sucursales de pickup) ----------
create table locations (
  id uuid primary key default uuid_generate_v4(),
  name text not null,                     -- ej: 'Surreal Roots - Santa Elena'
  address text not null,
  latitude numeric(9,6),
  longitude numeric(9,6),
  supports_pickup boolean default true,
  supports_delivery boolean default true,
  delivery_radius_km numeric(4,1) default 5,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- ---------- CLIENTES (identificados por teléfono, sin password) ----------
create table customers (
  id uuid primary key default uuid_generate_v4(),
  phone_number text unique,               -- opcional; la cuenta vive en Clerk por correo
  email text unique,
  clerk_user_id text unique,
  name text,
  birthday date,
  created_at timestamptz default now(),
  last_order_at timestamptz,
  cashback_balance numeric(10,2) default 0,
  total_earned numeric(10,2) default 0,  -- histórico acumulado, nunca baja
  points_balance int default 0,
  first_pound_discount_used boolean default false,
  terms_accepted_at timestamptz,
  marketing_opt_in boolean not null default false,
  marketing_opt_in_at timestamptz,
  active boolean default true
);

-- ---------- VERIFICACIÓN por WhatsApp (flujo inverso, costo cero) ----------
-- El cliente es quien envía el mensaje con el código a nuestro número de
-- WhatsApp Business. Nosotros solo recibimos (gratis) vía webhook y
-- comparamos. Nunca enviamos un mensaje saliente para verificar.
create table whatsapp_verifications (
  id uuid primary key default uuid_generate_v4(),
  phone_number text not null,             -- número que el cliente escribió en el form
  code text not null,                     -- código de 6 dígitos que le mostramos en pantalla
  expires_at timestamptz not null,
  verified_at timestamptz,                -- se llena cuando el webhook confirma el match
  matched_from_number text,               -- número real de WhatsApp desde el que llegó el mensaje
  created_at timestamptz default now()
);

-- ---------- CATEGORÍAS Y PRODUCTOS (café, pastelería, utensilios: prensa francesa, etc.) ----------
create table categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  sort_order int default 0
);

create table products (
  id uuid primary key default uuid_generate_v4(),
  category_id uuid references categories(id),
  name text not null,
  description text,
  price numeric(10,2) not null,
  image_url text,
  is_available boolean default true,
  sort_order int default 0
);

-- ---------- ÓRDENES ----------
create type fulfillment_type as enum ('pickup', 'delivery');
create type order_status as enum ('pending_payment', 'paid', 'preparing', 'ready', 'completed', 'cancelled', 'abandoned');

create table orders (
  id uuid primary key default uuid_generate_v4(),
  customer_id uuid not null references customers(id),
  location_id uuid references locations(id),      -- null si es delivery
  fulfillment_type fulfillment_type not null,
  delivery_address text,
  contact_phone text check (contact_phone is null or contact_phone ~ '^[267][0-9]{7}$'),
  terms_accepted_at timestamptz,
  marketing_opt_in boolean not null default false,
  delivery_latitude numeric(9,6),
  delivery_longitude numeric(9,6),
  subtotal numeric(10,2) not null,
  discount_applied numeric(10,2) default 0,
  cashback_applied numeric(10,2) default 0,       -- saldo gastado en este pedido
  first_pound_discount numeric(10,2) default 0,   -- 15% de una libra, una vez
  voucher_id uuid,                                -- un solo código por pedido
  voucher_code text,
  voucher_discount numeric(10,2) not null default 0,
  total numeric(10,2) not null,
  status order_status default 'pending_payment',
  wompi_transaction_id text,
  identificador_enlace_comercio text,  -- correlaciona con el webhook de Wompi
  id_enlace_wompi text,
  points_earned int default 0,
  reward_redeemed_id uuid,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid not null references products(id),
  quantity int not null default 1,
  unit_price numeric(10,2) not null,
  notes text
);

create index if not exists idx_orders_identificador_enlace_comercio
  on orders (identificador_enlace_comercio);

-- ---------- VOUCHERS DE DESCUENTO (un código por pedido) ----------
create table discount_vouchers (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  amount numeric(10,2) not null check (amount > 0 and amount <= 100),
  per_libra boolean not null default false,       -- $amount por cada libra
  active boolean not null default true,
  max_uses int check (max_uses is null or max_uses > 0),
  uses_count int not null default 0 check (uses_count >= 0),
  created_at timestamptz not null default now()
);

create table discount_voucher_redemptions (
  id uuid primary key default gen_random_uuid(),
  voucher_id uuid not null references discount_vouchers(id),
  order_id uuid not null unique references orders(id),
  customer_id uuid not null references customers(id),
  amount numeric(10,2) not null check (amount >= 0),
  created_at timestamptz not null default now()
);

alter table orders
  add constraint orders_voucher_id_fkey
  foreign key (voucher_id) references discount_vouchers(id);

-- ============================================================
-- CASHBACK ENGINE — configurable desde el Portal Surreal
-- ============================================================
create table cashback_rules (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  rate_percent numeric(5,2) not null,
  day_of_week int, -- 0=domingo...6=sábado, null=todos los días
  start_date date,
  end_date date,
  min_purchase_amount numeric(10,2) default 0,
  active boolean default true,
  created_at timestamptz default now()
);

create table cashback_transactions (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id),
  order_id uuid references orders(id),
  rule_id uuid references cashback_rules(id),
  type text not null check (type in ('earn','redeem','adjustment','expire')),
  amount numeric(10,2) not null,
  balance_after numeric(10,2) not null,
  note text,
  created_at timestamptz default now()
);

-- ---------- ADMIN USERS del Portal Surreal ----------
create table admin_users (
  id uuid primary key default uuid_generate_v4(),
  clerk_user_id text unique not null,
  role text default 'admin',
  created_at timestamptz default now()
);

create table retention_contacts (
  id uuid primary key default uuid_generate_v4(),
  customer_id uuid not null references customers(id),
  contacted_at timestamptz default now(),
  contacted_by uuid references admin_users(id),
  note text
);

create or replace view customers_inactive as
select c.*,
  (select max(o.created_at) from orders o where o.customer_id = c.id) as last_order_at,
  extract(day from now() - (select max(o.created_at) from orders o where o.customer_id = c.id))::int as days_inactive
from customers c;

-- ============================================================
-- COMERCIOS ALIADOS — directorio, beneficios cruzados y referidos
-- Ver migración 20260804205845 para el detalle de cada decisión.
-- ============================================================
create table allied_businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,              -- URLs legibles: /aliados/fernandos-cakes
  description text,
  category text,                          -- texto libre: categories es del catálogo de productos
  logo_url text,
  address text,
  latitude numeric(9,6),
  longitude numeric(9,6),
  contact_phone text,
  contact_whatsapp text,
  instagram_url text,
  referral_code text unique,              -- uno por negocio, ej 'FERNANDOS'
  is_active boolean default true,
  sort_order int default 0,
  created_at timestamptz default now()
);

create index idx_allied_businesses_active_sort
  on allied_businesses (is_active, sort_order);

create table allied_benefits (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references allied_businesses(id) on delete cascade,
  title text not null,                    -- ej '10% de descuento'
  description text,                       -- condiciones
  starts_on date,                         -- null = sin vigencia definida
  ends_on date,
  is_active boolean default true,
  created_at timestamptz default now()
);

create index idx_allied_benefits_business_id on allied_benefits (business_id);

-- Reclamo v1: código corto de un solo uso, validado a mano desde
-- /admin/aliados/validar. redeemed_at null = emitido pero sin usar.
create table benefit_redemptions (
  id uuid primary key default gen_random_uuid(),
  benefit_id uuid not null references allied_benefits(id) on delete cascade,
  customer_id uuid not null references customers(id),
  code text unique not null,              -- ej 'SR-4F2K9'
  issued_at timestamptz default now(),
  expires_at timestamptz not null,
  redeemed_at timestamptz,
  redeemed_note text
);

create index idx_benefit_redemptions_customer_id on benefit_redemptions (customer_id);
create index idx_benefit_redemptions_benefit_id on benefit_redemptions (benefit_id);

-- Los dos sentidos del referido en una sola tabla vía direction.
create table referrals (
  id uuid primary key default gen_random_uuid(),
  direction text not null check (direction in ('sr_to_ally', 'ally_to_sr')),
  business_id uuid not null references allied_businesses(id) on delete cascade,
  customer_id uuid references customers(id),   -- nullable: el clic puede preceder al login
  referral_code text,                          -- denormalizado a propósito
  source text,                                 -- 'benefit_claim' | 'link'
  order_id uuid references orders(id),
  created_at timestamptz default now()
);

create index idx_referrals_business_id on referrals (business_id);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
alter table locations enable row level security;
alter table customers enable row level security;
alter table whatsapp_verifications enable row level security;
alter table categories enable row level security;
alter table products enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table cashback_rules enable row level security;
alter table cashback_transactions enable row level security;
alter table admin_users enable row level security;
alter table retention_contacts enable row level security;
alter table allied_businesses enable row level security;
alter table allied_benefits enable row level security;
alter table benefit_redemptions enable row level security;
alter table referrals enable row level security;

create table if not exists affiliate_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  kind text not null check (kind in ('local', 'vendedor')),
  message text not null,
  created_at timestamptz default now()
);

alter table affiliate_inquiries enable row level security;

-- Lectura pública de catálogo/locations (para la tienda)
create policy "public read locations" on locations for select using (is_active = true);
create policy "public read categories" on categories for select using (true);
create policy "public read products" on products for select using (is_available = true);
create policy "public read cashback rules" on cashback_rules for select using (active = true);

-- Directorio de aliados y sus beneficios: /aliados es pública.
create policy "public read allied businesses" on allied_businesses for select using (is_active = true);
create policy "public read allied benefits" on allied_benefits for select using (is_active = true);

-- customers, orders, whatsapp_verifications y admin se manejan vía
-- service_role desde las API routes — no se exponen directo al cliente.
-- benefit_redemptions y referrals tampoco llevan policy: un cliente no
-- debe poder leer los códigos de otro ni el tráfico de referidos.

-- ---------- SEED: catálogo inicial de la tienda ----------
insert into categories (name, sort_order) values ('Café para tomar', 0);
insert into categories (name, sort_order) values ('Café por libra', 1);
insert into categories (name, sort_order) values ('Utensilios de café', 10);

insert into products (category_id, name, description, price, sort_order)
select id, 'Prensa francesa', 'Prensa francesa de vidrio, 350ml', 15.00, 0
from categories where name = 'Utensilios de café';

insert into products (category_id, name, description, price, sort_order)
select id, 'Café Clásico', 'Nuestra mezcla de todos los días, tueste medio.', 8.00, 0
from categories where name = 'Café por libra';

insert into products (category_id, name, description, price, sort_order)
select id, 'Café Pacamara', 'Variedad Pacamara de altura, notas afrutadas.', 8.00, 1
from categories where name = 'Café por libra';

insert into products (category_id, name, description, price, sort_order)
select id, 'Café de Temporada', 'Lote especial rotativo, consultá el origen actual.', 8.00, 2
from categories where name = 'Café por libra';

insert into products (category_id, name, description, price, sort_order, is_available)
select id, 'Café Caliente', 'Nuestro espresso de la casa, recién hecho.', 0.50, 0, true
from categories where name = 'Café para tomar';

insert into products (category_id, name, description, price, sort_order, is_available)
select id, 'Café Helado', 'Café frío sobre hielo, refrescante todo el día.', 1.00, 1, true
from categories where name = 'Café para tomar';

insert into products (category_id, name, description, price, sort_order, is_available)
select id, 'Cold Brew de Moca', 'Cold brew de 12 horas con un toque de chocolate.', 1.25, 2, true
from categories where name = 'Café para tomar';

insert into products (category_id, name, description, price, sort_order, is_available)
select id, 'Cold Brew de Naranja', 'Cold brew de 12 horas con un giro cítrico único.', 1.25, 3, true
from categories where name = 'Café para tomar';

-- ---------- SEED: sucursales Credisa ----------
-- Nota: no incluye "Pastelería Fernando's Cakes", que se cargó directo en
-- Supabase y no está trackeada acá ni en ninguna migración.
insert into locations (name, address) values
  ('Súper Tienda Credisa', 'Av Coatepeque y pje Jiboa, Col. Ciudad Credisa, Soyapango');

insert into locations (name, address, supports_delivery) values
  ('Feria Credisa Emprende', 'Colonia Ciudad Credisa, Soyapango', false);

insert into locations (name, address, supports_pickup, supports_delivery) values
  ('Con Francisco', 'Te lo entrega en mano. Coordinamos el punto.', true, false);

-- ---------- SEED: regla base de cashback ----------
insert into cashback_rules (name, rate_percent, active)
values ('Base', 5.00, true);

-- ============================================================
-- FUNCIONES
-- ============================================================
-- Incremento atómico de balance — usado por el webhook de Wompi al
-- acreditar cashback. Ver migración 20260728023828 para el detalle.
create or replace function increment_cashback_balance(p_customer_id uuid, p_amount numeric)
returns numeric
language plpgsql
as $$
declare
  v_new_balance numeric;
begin
  update customers
  set cashback_balance = cashback_balance + p_amount,
      total_earned = total_earned + greatest(p_amount, 0)
  where id = p_customer_id
  returning cashback_balance into v_new_balance;

  return v_new_balance;
end;
$$;

create or replace function decrement_cashback_balance(p_customer_id uuid, p_amount numeric)
returns numeric
language plpgsql
as $$
declare
  v_new_balance numeric;
begin
  if p_amount <= 0 then
    raise exception 'invalid_amount';
  end if;

  update customers
  set cashback_balance = cashback_balance - p_amount
  where id = p_customer_id
    and cashback_balance >= p_amount
  returning cashback_balance into v_new_balance;

  if v_new_balance is null then
    raise exception 'insufficient_cashback';
  end if;

  return v_new_balance;
end;
$$;

create or replace function restore_cashback_balance(p_customer_id uuid, p_amount numeric)
returns numeric
language plpgsql
as $$
declare
  v_new_balance numeric;
begin
  if p_amount <= 0 then
    raise exception 'invalid_amount';
  end if;

  update customers
  set cashback_balance = cashback_balance + p_amount
  where id = p_customer_id
  returning cashback_balance into v_new_balance;

  return v_new_balance;
end;
$$;

create or replace function increment_points_balance(p_customer_id uuid, p_amount int)
returns int
language plpgsql
as $$
declare
  v_new_balance int;
begin
  update customers
  set points_balance = coalesce(points_balance, 0) + p_amount
  where id = p_customer_id
  returning points_balance into v_new_balance;

  return v_new_balance;
end;
$$;

-- ============================================================
-- PUNTOS Y RECOMPENSAS (canje en local con código)
-- ============================================================
create table rewards (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  image_url text,
  promo_image_url text,
  promo_url text,
  promo_label text,
  points_cost int not null check (points_cost > 0),
  sort_order int default 0,
  is_active boolean default true,
  created_at timestamptz default now()
);

create table point_transactions (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id),
  order_id uuid references orders(id),
  type text not null check (type in ('earn','redeem','adjustment')),
  amount int not null,
  balance_after int not null,
  created_at timestamptz default now()
);

create table reward_redemptions (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id),
  reward_id uuid not null references rewards(id),
  code text unique not null,
  points_spent int not null,
  redeemed_at timestamptz,
  redeemed_note text,
  created_at timestamptz default now()
);

create index idx_reward_redemptions_customer_id on reward_redemptions (customer_id);

-- Café feria: palanca aparte de puntos y de cashback. Un perfil = un código.
create table welcome_codes (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null unique references customers(id),
  kind text not null default 'fair_coffee' check (kind in ('fair_coffee')),
  code text unique not null,
  issued_at timestamptz default now(),
  redeemed_at timestamptz,
  redeemed_note text
);

alter table rewards enable row level security;
alter table point_transactions enable row level security;
alter table reward_redemptions enable row level security;
alter table welcome_codes enable row level security;

create policy "public read rewards" on rewards for select using (is_active = true);

create or replace function redeem_reward(p_customer_id uuid, p_reward_id uuid, p_code text)
returns table (redemption_id uuid, points_spent int, balance_after int)
language plpgsql
as $$
declare
  v_reward rewards%rowtype;
  v_balance int;
  v_new_balance int;
  v_id uuid;
begin
  select * into v_reward from rewards where id = p_reward_id;
  if not found then
    raise exception 'reward_not_found';
  end if;
  if not v_reward.is_active then
    raise exception 'reward_inactive';
  end if;

  select points_balance into v_balance from customers where id = p_customer_id for update;
  if v_balance is null or v_balance < v_reward.points_cost then
    raise exception 'insufficient_points';
  end if;

  v_new_balance := v_balance - v_reward.points_cost;

  update customers set points_balance = v_new_balance where id = p_customer_id;

  insert into point_transactions (customer_id, type, amount, balance_after)
  values (p_customer_id, 'redeem', v_reward.points_cost, v_new_balance);

  insert into reward_redemptions (customer_id, reward_id, code, points_spent)
  values (p_customer_id, p_reward_id, p_code, v_reward.points_cost)
  returning id into v_id;

  return query select v_id, v_reward.points_cost, v_new_balance;
end;
$$;

-- ============================================================
-- CUMPLE, RULETA, BIBLIOTECA
-- ============================================================
create table birthday_codes (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id),
  year int not null,
  code text unique not null,
  issued_at timestamptz default now(),
  expires_at timestamptz not null,
  redeemed_at timestamptz,
  redeemed_note text,
  unique (customer_id, year)
);

create table surreal_facts (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in (
    'cafe', 'arte', 'psicologia', 'musica', 'historia', 'cine',
    'salvador', 'misterio', 'tecnologia', 'mente', 'universo', 'viajes', 'emprendimiento'
  )),
  title text not null unique,
  body text not null,
  sort_order int default 0
);

create table customer_discoveries (
  customer_id uuid not null references customers(id),
  fact_id uuid not null references surreal_facts(id),
  discovered_at timestamptz default now(),
  primary key (customer_id, fact_id)
);

create table roulette_state (
  id int primary key default 1 check (id = 1),
  spin_count bigint not null default 0
);

insert into roulette_state (id, spin_count) values (1, 0);

create table roulette_spins (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id),
  global_index bigint not null,
  outcome text not null check (outcome in ('points', 'story', 'cashback', 'coffee', 'discount', 'pending')),
  points_awarded int not null default 0,
  cashback_awarded numeric(10,2) not null default 0,
  fact_id uuid references surreal_facts(id),
  prize_code text,
  created_at timestamptz default now()
);

create table roulette_prize_codes (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id),
  spin_id uuid references roulette_spins(id),
  kind text not null check (kind in ('coffee', 'discount')),
  code text unique not null,
  issued_at timestamptz default now(),
  redeemed_at timestamptz,
  redeemed_note text
);

alter table birthday_codes enable row level security;
alter table surreal_facts enable row level security;
alter table customer_discoveries enable row level security;
alter table roulette_state enable row level security;
alter table roulette_spins enable row level security;
alter table roulette_prize_codes enable row level security;

create policy "public read surreal facts" on surreal_facts for select using (true);

create or replace function claim_roulette_spin(p_customer_id uuid)
returns jsonb
language plpgsql
as $$
declare
  v_last timestamptz;
  v_idx bigint;
  v_spin_id uuid;
begin
  perform pg_advisory_xact_lock(42, hashtext(p_customer_id::text));

  select created_at into v_last
  from roulette_spins
  where customer_id = p_customer_id
  order by created_at desc
  limit 1;

  if v_last is not null and v_last > now() - interval '24 hours' then
    return jsonb_build_object('ok', false, 'next_at', (v_last + interval '24 hours'));
  end if;

  update roulette_state
  set spin_count = spin_count + 1
  where id = 1
  returning spin_count into v_idx;

  if (v_idx is null) then
    insert into roulette_state (id, spin_count) values (1, 1)
    on conflict (id) do update set spin_count = roulette_state.spin_count + 1
    returning spin_count into v_idx;
  end if;

  insert into roulette_spins (customer_id, global_index, outcome)
  values (p_customer_id, v_idx, 'pending')
  returning id into v_spin_id;

  return jsonb_build_object('ok', true, 'spin_id', v_spin_id, 'global_index', v_idx);
end;
$$;

-- ============================================================
-- STORAGE
-- ============================================================
-- Bucket público de fotos de producto, usado por /admin.
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "Public read product-images"
on storage.objects for select
using (bucket_id = 'product-images');

-- Bucket público de logos de comercios aliados, usado por /admin/aliados.
insert into storage.buckets (id, name, public)
values ('allied-logos', 'allied-logos', true)
on conflict (id) do nothing;

create policy "Public read allied-logos"
on storage.objects for select
using (bucket_id = 'allied-logos');

-- Surreal Merch (catálogo, variantes, pedidos y bucket merch-images) vive en
-- supabase/migrations/20261211150000_surreal_merch.sql. No comparte tablas con el café.
