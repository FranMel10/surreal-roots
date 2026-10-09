-- Foto de cada premio para las miniaturas del portal y del canje.
alter table rewards add column if not exists image_url text;

update rewards
set image_url = '/images/prensa-francesa.jpg'
where title = 'Prensa francesa Surreal Roots'
  and image_url is null;
