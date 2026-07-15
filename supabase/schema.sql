-- ============================================================
-- SURREAL ROOTS COFFEE — Schema (single-tenant)
-- App exclusiva de Surreal Roots. Sin multi-negocio: si en el
-- futuro se necesita, se agrega esa capa entonces, no antes.
-- ============================================================

create extension if not exists "uuid-ossp";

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
  last_order_at timestamptz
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
  points_earned int default 0,
  reward_redeemed_id uuid,
  created_at timestamptz default now()
);

create table order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid not null references products(id),
  quantity int not null default 1,
  unit_price numeric(10,2) not null,
  notes text
);

-- ============================================================
-- LOYALTY ENGINE — configurable desde el Portal Surreal
-- ============================================================
create type reward_type as enum ('free_item', 'discount_percent', 'discount_fixed');

create table loyalty_rules (
  id uuid primary key default uuid_generate_v4(),
  name text not null,                      -- ej: 'Prensa francesa cada 15 pedidos'
  orders_required int not null,            -- cada cuántos pedidos se activa
  reward_type reward_type not null,
  reward_value numeric(10,2),              -- % o monto fijo (null si es free_item)
  free_product_id uuid references products(id), -- ej: prensa francesa, libra extra, etc.
  is_active boolean default true,
  created_at timestamptz default now()
);

create table loyalty_transactions (
  id uuid primary key default uuid_generate_v4(),
  customer_id uuid not null references customers(id),
  order_id uuid references orders(id),
  type text not null,                      -- 'earned' | 'redeemed'
  points int not null,
  rule_id uuid references loyalty_rules(id),
  created_at timestamptz default now()
);

-- ---------- ADMIN USERS del Portal Surreal ----------
create table admin_users (
  id uuid primary key default uuid_generate_v4(),
  clerk_user_id text unique not null,
  role text default 'admin',
  created_at timestamptz default now()
);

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
alter table loyalty_rules enable row level security;
alter table loyalty_transactions enable row level security;
alter table admin_users enable row level security;

-- Lectura pública de catálogo/locations (para la tienda)
create policy "public read locations" on locations for select using (is_active = true);
create policy "public read categories" on categories for select using (true);
create policy "public read products" on products for select using (is_available = true);
create policy "public read loyalty rules" on loyalty_rules for select using (is_active = true);

-- customers, orders, whatsapp_verifications y admin se manejan vía
-- service_role desde las API routes — no se exponen directo al cliente.

-- ---------- SEED: ejemplo de producto tipo utensilio ----------
insert into categories (name, sort_order) values ('Utensilios', 10);
insert into products (category_id, name, description, price)
select id, 'Prensa francesa', 'Prensa francesa de vidrio, 350ml', 18.00
from categories where name = 'Utensilios';
