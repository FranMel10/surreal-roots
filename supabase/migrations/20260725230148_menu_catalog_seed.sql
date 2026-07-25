-- Catálogo de la tienda (Día 3): ajusta el seed existente de categories/
-- products en vez de crear tablas nuevas (ya existían desde el schema base).

update categories set name = 'Utensilios de café' where name = 'Utensilios';
update products set price = 15.00 where name = 'Prensa francesa';

insert into categories (name, sort_order) values ('Café por libra', 0);

insert into products (category_id, name, description, price, sort_order)
select id, 'Café Clásico', 'Nuestra mezcla de todos los días, tueste medio.', 8.00, 0
from categories where name = 'Café por libra';

insert into products (category_id, name, description, price, sort_order)
select id, 'Café Pacamara', 'Variedad Pacamara de altura, notas afrutadas.', 8.00, 1
from categories where name = 'Café por libra';

insert into products (category_id, name, description, price, sort_order)
select id, 'Café de Temporada', 'Lote especial rotativo, consultá el origen actual.', 8.00, 2
from categories where name = 'Café por libra';
