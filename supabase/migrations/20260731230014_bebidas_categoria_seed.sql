-- Nueva categoría de bebidas de café listas para tomar, con productos de
-- monto bajo para poder probar un pago real de punta a punta.

-- 'Café por libra' estaba en sort_order 0 — se corre a 1 para que la
-- categoría nueva quede primera. 'Utensilios de café' sigue en 10, sin
-- choque.
update categories set sort_order = 1 where name = 'Café por libra';

insert into categories (name, sort_order) values ('Café para tomar', 0);

insert into products (category_id, name, description, price, sort_order, is_available)
select id, 'Café Caliente', 'Nuestro espresso de la casa, recién hecho.', 0.50, 0, true
from categories where name = 'Café para tomar';

insert into products (category_id, name, description, price, sort_order, is_available)
select id, 'Café Helado', 'Café frío sobre hielo, refrescante todo el día.', 1.00, 1, true
from categories where name = 'Café para tomar';

insert into products (category_id, name, description, price, sort_order, is_available)
select id, 'Cold Brew de Moca', 'Cold brew de 12 horas con un toque de chocolate.', 1.25, 2, true
from categories where name = 'Café para tomar';

insert into products (category_id, name, description, price, sort_order, is_available)
select id, 'Cold Brew de Naranja', 'Cold brew de 12 horas con un giro cítrico único.', 1.25, 3, true
from categories where name = 'Café para tomar';
