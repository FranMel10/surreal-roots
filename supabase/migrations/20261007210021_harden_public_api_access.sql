-- The Next.js server uses the service role. The public anon key must not be
-- able to write balances, orders, or call the money functions.

revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;

grant select on
  public.products,
  public.categories,
  public.locations,
  public.rewards,
  public.cashback_rules,
  public.surreal_facts
to anon, authenticated;

grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

alter function public.increment_cashback_balance(uuid, numeric) set search_path = pg_catalog, public;
alter function public.decrement_cashback_balance(uuid, numeric) set search_path = pg_catalog, public;
alter function public.restore_cashback_balance(uuid, numeric) set search_path = pg_catalog, public;
alter function public.increment_points_balance(uuid, integer) set search_path = pg_catalog, public;
alter function public.decrement_points_balance(uuid, integer) set search_path = pg_catalog, public;
alter function public.redeem_reward(uuid, uuid, text) set search_path = pg_catalog, public;
alter function public.claim_roulette_spin(uuid) set search_path = pg_catalog, public;

create table if not exists public.request_limits (
  id bigint generated always as identity primary key,
  bucket text not null,
  created_at timestamptz not null default now()
);

create index if not exists request_limits_bucket_created_idx
  on public.request_limits (bucket, created_at desc);

alter table public.request_limits enable row level security;
revoke all on public.request_limits from anon, authenticated;
grant select, insert, delete on public.request_limits to service_role;
grant usage, select on sequence public.request_limits_id_seq to service_role;
