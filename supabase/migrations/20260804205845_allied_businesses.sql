-- ============================================================
-- COMERCIOS ALIADOS (Día 6)
-- Tres piezas: directorio de negocios, beneficios cruzados que esos
-- negocios ofrecen a clientes de Surreal Roots, y tracking de referidos
-- en ambos sentidos. No toca ninguna tabla existente.
-- ============================================================

-- ---------- DIRECTORIO ----------
-- category es texto libre a propósito: la tabla categories existente es
-- del catálogo de productos y mezclar ambas cosas sería peor que repetir
-- un string acá.
-- latitude/longitude quedan nullable siguiendo el patrón de locations,
-- para no bloquear un mapa más adelante.
create table allied_businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,              -- URLs legibles: /aliados/fernandos-cakes
  description text,
  category text,
  logo_url text,
  address text,
  latitude numeric(9,6),
  longitude numeric(9,6),
  contact_phone text,
  contact_whatsapp text,
  instagram_url text,
  referral_code text unique,              -- uno por negocio, ej 'FERNANDOS'
  is_active boolean default true,
  sort_order int default 0,
  created_at timestamptz default now()
);

-- El directorio público siempre filtra por is_active y ordena por
-- sort_order — vale el índice compuesto aunque la tabla arranque chica.
create index idx_allied_businesses_active_sort
  on allied_businesses (is_active, sort_order);

-- ---------- BENEFICIOS ----------
-- starts_on/ends_on nulos = sin vigencia definida (beneficio permanente).
-- La validación de "está vigente hoy" se hace en lib/allied/benefits.ts
-- para tener el mismo criterio en la ficha pública y al reclamar.
create table allied_benefits (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references allied_businesses(id) on delete cascade,
  title text not null,                    -- ej '10% de descuento'
  description text,                       -- condiciones, ej 'En compras mayores a $10'
  starts_on date,
  ends_on date,
  is_active boolean default true,
  created_at timestamptz default now()
);

create index idx_allied_benefits_business_id on allied_benefits (business_id);

-- ---------- CANJES ----------
-- Mecanismo de reclamo v1: código corto de un solo uso que el cliente
-- muestra o dicta en el local del aliado, y que se valida a mano desde
-- /admin/aliados/validar. Sin QR ni app para el comercio todavía — el
-- código ya es un string, envolverlo en QR después no requiere migración.
-- redeemed_at null = emitido pero sin usar.
create table benefit_redemptions (
  id uuid primary key default gen_random_uuid(),
  benefit_id uuid not null references allied_benefits(id) on delete cascade,
  customer_id uuid not null references customers(id),
  code text unique not null,              -- ej 'SR-4F2K9'
  issued_at timestamptz default now(),
  expires_at timestamptz not null,
  redeemed_at timestamptz,
  redeemed_note text
);

create index idx_benefit_redemptions_customer_id on benefit_redemptions (customer_id);
create index idx_benefit_redemptions_benefit_id on benefit_redemptions (benefit_id);

-- ---------- REFERIDOS ----------
-- Una sola tabla cubre los dos sentidos vía direction:
--   sr_to_ally  → se inserta solo cuando un cliente reclama un beneficio
--                 (cero fricción: responde "cuántos clientes le mandamos").
--   ally_to_sr  → el aliado comparte /aliados/ref/SUCODIGO, eso setea la
--                 cookie sr_referral y al crear la orden se guarda la fila.
-- referral_code se denormaliza para que el histórico no se corrompa si el
-- negocio cambia su código después.
-- customer_id es nullable: en ally_to_sr el clic puede pasar antes de que
-- la persona se identifique por WhatsApp.
create table referrals (
  id uuid primary key default gen_random_uuid(),
  direction text not null check (direction in ('sr_to_ally', 'ally_to_sr')),
  business_id uuid not null references allied_businesses(id) on delete cascade,
  customer_id uuid references customers(id),
  referral_code text,
  source text,                            -- 'benefit_claim' | 'link'
  order_id uuid references orders(id),
  created_at timestamptz default now()
);

create index idx_referrals_business_id on referrals (business_id);

-- ============================================================
-- ROW LEVEL SECURITY — misma convención que el resto del schema:
-- lectura pública solo de lo que la tienda necesita mostrar, el resto
-- únicamente vía service_role desde las API routes.
-- ============================================================
alter table allied_businesses enable row level security;
alter table allied_benefits enable row level security;
alter table benefit_redemptions enable row level security;
alter table referrals enable row level security;

create policy "public read allied businesses" on allied_businesses
  for select using (is_active = true);

create policy "public read allied benefits" on allied_benefits
  for select using (is_active = true);

-- benefit_redemptions y referrals no llevan policy: un cliente no debe
-- poder leer los códigos de otro ni el tráfico de referidos.

-- ============================================================
-- STORAGE — logos de los negocios aliados
-- ============================================================
-- Mismo patrón que product-images: bucket público creado por SQL, subidas
-- siempre desde app/api/admin/* con service_role (bypassa RLS), y lectura
-- pública explícita para no depender solo de la bandera "public".
insert into storage.buckets (id, name, public)
values ('allied-logos', 'allied-logos', true)
on conflict (id) do nothing;

create policy "Public read allied-logos"
on storage.objects for select
using (bucket_id = 'allied-logos');

-- Sin seed: los aliados reales se cargan desde /admin/aliados cuando estén
-- confirmados.
