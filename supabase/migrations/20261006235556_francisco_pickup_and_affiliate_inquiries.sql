insert into locations (name, address, supports_pickup, supports_delivery, is_active)
select 'Con Francisco', 'Te lo entrega en mano. Coordinamos el punto.', true, false, true
where not exists (
  select 1 from locations where name = 'Con Francisco'
);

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
