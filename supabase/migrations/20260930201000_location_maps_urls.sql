-- Links de Google Maps para que el cliente no se pierda al recoger.
alter table locations
  add column if not exists maps_url text;

update locations
set maps_url = 'https://share.google/pLrsn90FdaAssMyy8'
where name ilike '%fernando%';

update locations
set maps_url = 'https://share.google/4pIKpsByRSzfbQk0K'
where name ilike '%súper tienda credisa%'
   or name ilike '%super tienda credisa%';
