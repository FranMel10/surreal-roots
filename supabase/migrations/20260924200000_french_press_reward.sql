-- Premio gordo de puntos: prensa francesa de la casa.
-- 36.000 pts ≈ cientos de giros diarios de ruleta (casi siempre 25–50 pts).
insert into rewards (title, description, points_cost, sort_order, is_active)
select
  'Prensa francesa Surreal Roots',
  'Prensa francesa de Surreal Roots Coffee. Canje en el local, un uso. Pensada para quien vuelve a girar todos los días.',
  36000,
  50,
  true
where not exists (
  select 1 from rewards where title = 'Prensa francesa Surreal Roots'
);
