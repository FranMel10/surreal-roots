-- Copy de temporada para Café de Temporada / Elixir de Otoño.
update products
set description = 'Nuestra mezcla de temporada. Bourbon dulce, canela, nuez moscada y jengibre. Sabores que abrazan el momento — mientras dure el lote.'
where name ilike '%temporada%'
   or name ilike '%elixir%'
   or name ilike '%otoño%'
   or name ilike '%otono%';
