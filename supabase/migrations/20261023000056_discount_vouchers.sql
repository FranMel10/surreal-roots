-- Vouchers de descuento del portal admin. Un pedido acepta un solo código.
-- El 15% de la primera libra y el cashback siguen en sus propias columnas.

create table public.discount_vouchers (
  id uuid primary key default gen_random_uuid(),
  code text not null,
  name text not null,
  amount numeric(10,2) not null check (amount > 0 and amount <= 100),
  per_libra boolean not null default false,
  active boolean not null default true,
  max_uses integer check (max_uses is null or max_uses > 0),
  uses_count integer not null default 0 check (uses_count >= 0),
  created_at timestamptz not null default now()
);

create unique index discount_vouchers_code_key on public.discount_vouchers (code);

create table public.discount_voucher_redemptions (
  id uuid primary key default gen_random_uuid(),
  voucher_id uuid not null references public.discount_vouchers (id),
  order_id uuid not null references public.orders (id),
  customer_id uuid not null references public.customers (id),
  amount numeric(10,2) not null check (amount >= 0),
  created_at timestamptz not null default now(),
  unique (order_id)
);

create index discount_voucher_redemptions_voucher_id_idx
  on public.discount_voucher_redemptions (voucher_id);

alter table public.orders
  add column voucher_id uuid references public.discount_vouchers (id),
  add column voucher_code text,
  add column voucher_discount numeric(10,2) not null default 0;

create index orders_voucher_id_idx on public.orders (voucher_id);

alter table public.discount_vouchers enable row level security;
alter table public.discount_voucher_redemptions enable row level security;

revoke all on public.discount_vouchers from anon, authenticated;
revoke all on public.discount_voucher_redemptions from anon, authenticated;
grant all on public.discount_vouchers to service_role;
grant all on public.discount_voucher_redemptions to service_role;

-- Reserva el uso y deja el canje en la misma transacción.
-- Si el pedido ya tiene voucher, el unique de order_id revierte el incremento.
create or replace function public.claim_discount_voucher(
  p_voucher_id uuid,
  p_order_id uuid,
  p_customer_id uuid,
  p_amount numeric
) returns boolean
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  claimed uuid;
begin
  update public.discount_vouchers
  set uses_count = uses_count + 1
  where id = p_voucher_id
    and active = true
    and (max_uses is null or uses_count < max_uses)
  returning id into claimed;

  if claimed is null then
    return false;
  end if;

  insert into public.discount_voucher_redemptions (voucher_id, order_id, customer_id, amount)
  values (p_voucher_id, p_order_id, p_customer_id, p_amount);

  return true;
end;
$$;

create or replace function public.release_discount_voucher(p_order_id uuid)
returns void
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  released uuid;
begin
  delete from public.discount_voucher_redemptions
  where order_id = p_order_id
  returning voucher_id into released;

  if released is null then
    return;
  end if;

  update public.discount_vouchers
  set uses_count = greatest(uses_count - 1, 0)
  where id = released;
end;
$$;

revoke all on function public.claim_discount_voucher(uuid, uuid, uuid, numeric) from public, anon, authenticated;
revoke all on function public.release_discount_voucher(uuid) from public, anon, authenticated;
grant execute on function public.claim_discount_voucher(uuid, uuid, uuid, numeric) to service_role;
grant execute on function public.release_discount_voucher(uuid) to service_role;
