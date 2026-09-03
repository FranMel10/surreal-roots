-- Semana A: perfil (cumple), café feria, 15% primera libra, gastar cashback,
-- y schema de puntos/rewards alineado con lo que ya corre en Supabase.

alter table customers add column if not exists birthday date;
alter table customers add column if not exists points_balance int default 0;
alter table customers add column if not exists first_pound_discount_used boolean default false;
alter table customers add column if not exists active boolean default true;

alter table orders add column if not exists cashback_applied numeric(10,2) default 0;
alter table orders add column if not exists first_pound_discount numeric(10,2) default 0;

do $$
begin
  if not exists (
    select 1 from pg_enum e
    join pg_type t on t.oid = e.enumtypid
    where t.typname = 'order_status' and e.enumlabel = 'abandoned'
  ) then
    alter type order_status add value 'abandoned';
  end if;
end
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

-- Devuelve saldo sin tocar total_earned (el cashback ya se había ganado).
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

do $$
begin
  if not exists (select 1 from pg_proc where proname = 'increment_points_balance') then
    execute $fn$
      create function increment_points_balance(p_customer_id uuid, p_amount int)
      returns int
      language plpgsql
      as $body$
      declare
        v_new_balance int;
      begin
        update customers
        set points_balance = coalesce(points_balance, 0) + p_amount
        where id = p_customer_id
        returning points_balance into v_new_balance;

        return v_new_balance;
      end;
      $body$;
    $fn$;
  end if;
end
$$;

create table if not exists rewards (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  points_cost int not null check (points_cost > 0),
  sort_order int default 0,
  is_active boolean default true,
  created_at timestamptz default now()
);

create table if not exists point_transactions (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id),
  order_id uuid references orders(id),
  type text not null check (type in ('earn','redeem','adjustment')),
  amount int not null,
  balance_after int not null,
  created_at timestamptz default now()
);

create table if not exists reward_redemptions (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id),
  reward_id uuid not null references rewards(id),
  code text unique not null,
  points_spent int not null,
  redeemed_at timestamptz,
  redeemed_note text,
  created_at timestamptz default now()
);

create index if not exists idx_reward_redemptions_customer_id on reward_redemptions (customer_id);

create table if not exists welcome_codes (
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

do $$
begin
  if not exists (
    select 1 from pg_policies where tablename = 'rewards' and policyname = 'public read rewards'
  ) then
    create policy "public read rewards" on rewards for select using (is_active = true);
  end if;
end
$$;

-- Si redeem_reward ya existe en producción, no se pisa: la firma y los
-- mensajes de error (reward_not_found / reward_inactive / insufficient_points)
-- coinciden con /api/rewards/redeem. Solo se crea cuando falta.
do $$
begin
  if not exists (select 1 from pg_proc where proname = 'redeem_reward') then
    execute $fn$
      create function redeem_reward(p_customer_id uuid, p_reward_id uuid, p_code text)
      returns table (redemption_id uuid, points_spent int, balance_after int)
      language plpgsql
      as $body$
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
      $body$;
    $fn$;
  end if;
end
$$;
