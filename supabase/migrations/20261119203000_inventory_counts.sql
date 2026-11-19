-- Conteo de lo que hay: café a granel (gramos) y bolsas (unidades).
-- El saldo no se edita a mano. apply_inventory_count deja el movimiento.

create table public.inventory_items (
  id uuid primary key default gen_random_uuid(),
  code text not null,
  name text not null,
  kind text not null,
  base_unit text not null,
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint inventory_items_code_unique unique (code),
  constraint inventory_items_kind_check check (kind in ('bulk', 'packaging', 'finished')),
  constraint inventory_items_unit_check check (base_unit in ('g', 'unit'))
);

create table public.inventory_balances (
  item_id uuid primary key references public.inventory_items (id),
  quantity_base numeric(14,3) not null default 0,
  updated_at timestamptz not null default now(),
  constraint inventory_balances_nonnegative check (quantity_base >= 0)
);

create table public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.inventory_items (id),
  quantity_base numeric(14,3) not null,
  balance_after numeric(14,3) not null,
  kind text not null,
  note text,
  staff_id uuid references public.staff_users (id),
  staff_name text not null,
  created_at timestamptz not null default now(),
  constraint inventory_movements_kind_check check (kind in ('count')),
  constraint inventory_movements_balance_nonnegative check (balance_after >= 0)
);

create index inventory_movements_created_idx
  on public.inventory_movements (created_at desc);

alter table public.inventory_items enable row level security;
alter table public.inventory_balances enable row level security;
alter table public.inventory_movements enable row level security;

revoke all on public.inventory_items from public, anon, authenticated;
revoke all on public.inventory_balances from public, anon, authenticated;
revoke all on public.inventory_movements from public, anon, authenticated;

grant select, insert, update on public.inventory_items to service_role;
grant select, insert, update on public.inventory_balances to service_role;
grant select, insert on public.inventory_movements to service_role;

insert into public.inventory_items (code, name, kind, base_unit, sort_order) values
  ('cafe-classic-granel', 'Café Classic a granel', 'bulk', 'g', 10),
  ('cafe-pacamara-granel', 'Café Pacamara a granel', 'bulk', 'g', 20),
  ('bolsa-classic', 'Bolsas Classic', 'packaging', 'unit', 30),
  ('bolsa-pacamara', 'Bolsas Pacamara', 'packaging', 'unit', 40);

insert into public.inventory_balances (item_id, quantity_base)
select id, 0 from public.inventory_items;

create or replace function public.apply_inventory_count(
  p_lines jsonb,
  p_note text,
  p_staff_id uuid,
  p_staff_name text
) returns integer
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  line jsonb;
  v_item public.inventory_items%rowtype;
  v_current numeric(14,3);
  v_next numeric(14,3);
  v_display numeric;
  v_changed integer := 0;
begin
  if p_staff_name is null or length(btrim(p_staff_name)) = 0 then
    raise exception 'staff_required';
  end if;
  if jsonb_typeof(p_lines) is distinct from 'array' then
    raise exception 'lines_required';
  end if;

  for line in select value from jsonb_array_elements(p_lines)
  loop
    select * into v_item
    from public.inventory_items
    where id = (line->>'item_id')::uuid
      and active
    for update;

    if not found then
      raise exception 'item_missing';
    end if;

    v_display := (line->>'quantity')::numeric;
    if v_display is null or v_display < 0 or v_display > 100000 then
      raise exception 'quantity_invalid';
    end if;

    if v_item.base_unit = 'g' then
      v_next := round(v_display * 453.59237, 3);
    elsif v_item.base_unit = 'unit' then
      if v_display <> trunc(v_display) then
        raise exception 'units_must_be_whole';
      end if;
      v_next := v_display;
    else
      raise exception 'unit_unknown';
    end if;

    select quantity_base into v_current
    from public.inventory_balances
    where item_id = v_item.id
    for update;

    if v_current is null then
      raise exception 'balance_missing';
    end if;

    if v_next = v_current then
      continue;
    end if;

    update public.inventory_balances
    set quantity_base = v_next,
        updated_at = now()
    where item_id = v_item.id;

    insert into public.inventory_movements (
      item_id, quantity_base, balance_after, kind, note, staff_id, staff_name
    ) values (
      v_item.id,
      v_next - v_current,
      v_next,
      'count',
      nullif(btrim(coalesce(p_note, '')), ''),
      p_staff_id,
      btrim(p_staff_name)
    );

    v_changed := v_changed + 1;
  end loop;

  return v_changed;
end;
$$;

revoke all on function public.apply_inventory_count(jsonb, text, uuid, text) from public, anon, authenticated;
grant execute on function public.apply_inventory_count(jsonb, text, uuid, text) to service_role;
