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
  phone_number text unique not null,      -- formato E.164, ej: +503XXXXXXXX
  name text,
  created_at timestamptz default now(),
  last_order_at timestamptz,
  cashback_balance numeric(10,2) default 0,
  total_earned numeric(10,2) default 0  -- histórico acumulado, nunca baja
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
create type order_status as enum ('pending_payment', 'paid', 'preparing', 'ready', 'completed', 'cancelled');

create table orders (
  id uuid primary key default uuid_generate_v4(),
  customer_id uuid not null references customers(id),
  location_id uuid references locations(id),      -- null si es delivery
  fulfillment_type fulfillment_type not null,
  delivery_address text,
  delivery_latitude numeric(9,6),
  delivery_longitude numeric(9,6),
  subtotal numeric(10,2) not null,
  discount_applied numeric(10,2) default 0,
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

-- Lectura pública de catálogo/locations (para la tienda)
create policy "public read locations" on locations for select using (is_active = true);
create policy "public read categories" on categories for select using (true);
create policy "public read products" on products for select using (is_available = true);
create policy "public read cashback rules" on cashback_rules for select using (active = true);

-- customers, orders, whatsapp_verifications y admin se manejan vía
-- service_role desde las API routes — no se exponen directo al cliente.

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
