alter table orders
  add column if not exists contact_phone text;

alter table orders
  drop constraint if exists orders_contact_phone_check;

alter table orders
  add constraint orders_contact_phone_check
  check (contact_phone is null or contact_phone ~ '^[267][0-9]{7}$');
