-- Día 9–11: cupón de cumple (un uso / año), ruleta diaria, biblioteca de datos.

create table if not exists birthday_codes (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id),
  year int not null,
  code text unique not null,
  issued_at timestamptz default now(),
  expires_at timestamptz not null,
  redeemed_at timestamptz,
  redeemed_note text,
  unique (customer_id, year)
);

create index if not exists idx_birthday_codes_customer_id on birthday_codes (customer_id);

create table if not exists surreal_facts (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('cafe', 'arte', 'psicologia', 'musica', 'historia', 'cine')),
  title text not null,
  body text not null,
  sort_order int default 0
);

create table if not exists customer_discoveries (
  customer_id uuid not null references customers(id),
  fact_id uuid not null references surreal_facts(id),
  discovered_at timestamptz default now(),
  primary key (customer_id, fact_id)
);

create table if not exists roulette_state (
  id int primary key default 1 check (id = 1),
  spin_count bigint not null default 0
);

insert into roulette_state (id, spin_count) values (1, 0)
on conflict (id) do nothing;

create table if not exists roulette_spins (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id),
  global_index bigint not null,
  outcome text not null check (outcome in ('points', 'story', 'cashback', 'coffee', 'discount', 'pending')),
  points_awarded int not null default 0,
  cashback_awarded numeric(10,2) not null default 0,
  fact_id uuid references surreal_facts(id),
  prize_code text,
  created_at timestamptz default now()
);

create index if not exists idx_roulette_spins_customer_created
  on roulette_spins (customer_id, created_at desc);

create table if not exists roulette_prize_codes (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id),
  spin_id uuid references roulette_spins(id),
  kind text not null check (kind in ('coffee', 'discount')),
  code text unique not null,
  issued_at timestamptz default now(),
  redeemed_at timestamptz,
  redeemed_note text
);

alter table birthday_codes enable row level security;
alter table surreal_facts enable row level security;
alter table customer_discoveries enable row level security;
alter table roulette_state enable row level security;
alter table roulette_spins enable row level security;
alter table roulette_prize_codes enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies where tablename = 'surreal_facts' and policyname = 'public read surreal facts'
  ) then
    create policy "public read surreal facts" on surreal_facts for select using (true);
  end if;
end
$$;

create or replace function claim_roulette_spin(p_customer_id uuid)
returns jsonb
language plpgsql
as $$
declare
  v_last timestamptz;
  v_idx bigint;
  v_spin_id uuid;
begin
  perform pg_advisory_xact_lock(42, hashtext(p_customer_id::text));

  select created_at into v_last
  from roulette_spins
  where customer_id = p_customer_id
  order by created_at desc
  limit 1;

  if v_last is not null and v_last > now() - interval '24 hours' then
    return jsonb_build_object(
      'ok', false,
      'next_at', (v_last + interval '24 hours')
    );
  end if;

  update roulette_state
  set spin_count = spin_count + 1
  where id = 1
  returning spin_count into v_idx;

  if v_idx is null then
    insert into roulette_state (id, spin_count) values (1, 1)
    on conflict (id) do update set spin_count = roulette_state.spin_count + 1
    returning spin_count into v_idx;
  end if;

  insert into roulette_spins (customer_id, global_index, outcome)
  values (p_customer_id, v_idx, 'pending')
  returning id into v_spin_id;

  return jsonb_build_object(
    'ok', true,
    'spin_id', v_spin_id,
    'global_index', v_idx
  );
end;
$$;

create unique index if not exists surreal_facts_title_unique on surreal_facts (title);

insert into surreal_facts (category, title, body, sort_order) values
  ('cafe', 'El café llegó soñando', 'El surrealismo nació cuando Europa todavía tomaba café como combustible de café y manifiesto. Breton escribía de madrugada; el espresso era el otro automatismo.', 1),
  ('cafe', 'La taza invertida', 'En El Salvador se dice que el café “abre el ojo”. Los surrealistas preferían cerrarlo: soñar despierto con la misma infusión.', 2),
  ('cafe', 'Cereza, no grano', 'El café es una cereza. El grano es la semilla. Lo que tostamos es el hueso de una fruta que alguien confundió con mineral.', 3),
  ('arte', 'El reloj de Dalí', 'Los relojes blandos no miden la hora: miden cómo se derrite la espera de un café que nunca llega a la temperatura justa.', 4),
  ('arte', 'Magritte y la pipa', 'Ceci n’est pas une pipe. Tampoco esta taza es una taza: es un acuerdo para no quemarnos los labios.', 5),
  ('psicologia', 'El inconsciente caliente', 'Freud asociaba el sueño con deseos. Jung, con imágenes. Una taza a las 6 a.m. es las dos cosas, sin diván.', 6),
  ('psicologia', 'Ritual contra el azar', 'Repetir el mismo café cada mañana es un hechizo menor: le pedimos al día que se parezca al de ayer.', 7),
  ('musica', 'Café cantante', 'Antes de ser cafetería, el café fue escenario. En París, el ruido de las tazas era la batería de los poetas.', 8),
  ('musica', 'El silencio del molino', 'Moler de golpe es percusión. Moler lento es drone. El grano decide el tempo.', 9),
  ('historia', 'El decreto del grano', 'En el siglo XVIII el café se prohibió y se adoró con la misma intensidad. Pocas bebidas han sido ley y contrabando a la vez.', 10),
  ('historia', 'Santa Ana y el oro verde', 'El café salvadoreño no es telón de fondo: fue economía, ferrocarril y apellido. La taza local carga siglo y medio.', 11),
  ('cine', 'Corte en la cafetera', 'Hitchcock usaba el café como relleno de diálogo. Buñuel lo usaba como objeto sospechoso. Los dos tenían razón.', 12),
  ('cine', 'El extra en la mesa', 'En el cine, una taza llena que nadie toma es atrezzo. En la vida, es la escena que todavía no empieza.', 13)
on conflict (title) do nothing;
