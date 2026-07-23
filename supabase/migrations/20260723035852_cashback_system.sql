-- ============================================================
-- CASHBACK SYSTEM — reemplaza el sistema de loyalty
-- ============================================================

-- Eliminar sistema de loyalty (reemplazado por cashback)
drop table if exists loyalty_transactions cascade;
drop table if exists loyalty_rules cascade;

create extension if not exists "pgcrypto";

-- Reglas de cashback configurables (base % + promociones por día/fecha)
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

insert into cashback_rules (name, rate_percent, active)
values ('Base', 1.00, true);

alter table customers add column if not exists cashback_balance numeric(10,2) default 0;
-- Nota: se omite el "alter table customers alter column email drop not null"
-- del pedido original — la tabla customers no tiene columna email en este
-- schema (los clientes se identifican por phone_number).

create table cashback_transactions (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references customers(id) not null,
  order_id uuid references orders(id),
  rule_id uuid references cashback_rules(id),
  type text not null check (type in ('earn','redeem','adjustment','expire')),
  amount numeric(10,2) not null,
  balance_after numeric(10,2) not null,
  note text,
  created_at timestamptz default now()
);

create table retention_contacts (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references customers(id) not null,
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
-- ROW LEVEL SECURITY — misma convención que el resto del schema:
-- todo bloqueado por defecto, solo service_role (API routes) accede,
-- salvo la lectura pública de la tasa base de cashback.
-- ============================================================
alter table cashback_rules enable row level security;
alter table cashback_transactions enable row level security;
alter table retention_contacts enable row level security;

create policy "public read cashback rules" on cashback_rules for select using (active = true);
