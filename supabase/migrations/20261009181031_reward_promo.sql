-- Publicidad al abrir un premio: imagen grande + enlace (menú, Instagram, etc.).
alter table rewards add column if not exists promo_image_url text;
alter table rewards add column if not exists promo_url text;
alter table rewards add column if not exists promo_label text;

update rewards
set
  image_url = '/images/rewards/french-press-square.jpg',
  promo_image_url = '/images/rewards/french-press-promo.jpg',
  promo_url = '/menu',
  promo_label = 'Ver en el menú'
where title = 'Prensa francesa Surreal Roots';

update rewards
set
  image_url = '/images/rewards/streetwear-square.jpg',
  promo_image_url = '/images/rewards/streetwear-promo.jpg',
  promo_url = 'https://www.instagram.com/vilstreetwear/',
  promo_label = 'Ver el drop en Instagram'
where title ilike 'VIL Street Wear%';
