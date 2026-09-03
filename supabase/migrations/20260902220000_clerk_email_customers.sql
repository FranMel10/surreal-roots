-- Clientes identificados por Clerk (correo). El teléfono deja de ser obligatorio.

alter table customers alter column phone_number drop not null;

alter table customers add column if not exists email text;
alter table customers add column if not exists clerk_user_id text;

create unique index if not exists customers_email_unique
  on customers (email) where email is not null;

create unique index if not exists customers_clerk_user_id_unique
  on customers (clerk_user_id) where clerk_user_id is not null;
