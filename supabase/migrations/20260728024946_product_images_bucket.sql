-- Bucket público para fotos de producto del panel /admin. Se crea vía SQL
-- (storage.buckets es una tabla normal) en vez de requerir que alguien lo
-- cree a mano desde el dashboard.
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

-- Las subidas/reemplazos se hacen siempre desde app/api/admin/* con la
-- service_role key (bypassa RLS, igual que el resto de la app), así que no
-- hace falta una policy de insert/update. Sí agregamos lectura pública
-- explícita en storage.objects para no depender únicamente de la bandera
-- "public" del bucket.
create policy "Public read product-images"
on storage.objects for select
using (bucket_id = 'product-images');
