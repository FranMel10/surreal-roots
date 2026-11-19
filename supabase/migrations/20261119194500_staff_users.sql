-- Equipo del portal. Cada persona entra con su usuario.
-- El servidor usa service_role; anon y authenticated no tienen acceso.
-- La contraseña vive solo como hash. No hay borrado desde la app:
-- una baja es active = false, para no perder el historial.

create table public.staff_users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  username text not null,
  password_hash text not null,
  role text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint staff_users_username_unique unique (username),
  constraint staff_users_username_format check (username ~ '^[a-z0-9][a-z0-9._-]{1,38}$'),
  constraint staff_users_role_check check (role in ('admin', 'inventory', 'purchasing', 'finance'))
);

alter table public.staff_users enable row level security;

revoke all on public.staff_users from public, anon, authenticated;
grant select, insert, update, delete on public.staff_users to service_role;
