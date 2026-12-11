-- Primera foto del Surreal Club Tee: lámina de arte, frente y espalda.
-- La migración original ya corrió; esto reordena las fotos que ya existen.

update public.merch_product_images
set is_primary = false,
    display_order = display_order + 1
where product_id = 'b2222222-2222-4222-8222-222222222222'
  and image_url <> '/images/merch/surreal-club-studio.png'
  and not exists (
    select 1
    from public.merch_product_images existing
    where existing.product_id = 'b2222222-2222-4222-8222-222222222222'
      and existing.image_url = '/images/merch/surreal-club-studio.png'
  );

insert into public.merch_product_images (product_id, image_url, alt_text, display_order, is_primary)
select
  'b2222222-2222-4222-8222-222222222222',
  '/images/merch/surreal-club-studio.png',
  'Playera Surreal Club: arte, frente y espalda',
  0,
  true
where not exists (
  select 1
  from public.merch_product_images
  where product_id = 'b2222222-2222-4222-8222-222222222222'
    and image_url = '/images/merch/surreal-club-studio.png'
);

update public.merch_products
set main_image = '/images/merch/surreal-club-studio.png'
where id = 'b2222222-2222-4222-8222-222222222222';
