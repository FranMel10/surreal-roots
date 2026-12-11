# Surreal Merch

Módulo de ropa dentro de la misma app. El café sigue en `products` / `orders`. Merch usa tablas `merch_*`, un carrito aparte y pedidos aparte.

El cobro usa las mismas credenciales de Wompi (`WOMPI_APP_ID`, `WOMPI_API_SECRET`) y el mismo webhook `POST /api/webhooks/wompi`. Un pedido de merch se identifica con `merch-<uuid>`. El webhook solo marca pagado ese pedido de merch y no acredita cashback ni puntos. Un pedido de café sigue el camino de siempre.

## Aplicar la base

Migración: `supabase/migrations/20261211150000_surreal_merch.sql`.

Crea categorías, productos, variantes, imágenes, pedidos, el bucket público `merch-images` y dos funciones que solo puede ejecutar `service_role`:

- `create_merch_order` — precios y stock se leen en la base, y se reserva la existencia.
- `release_merch_order` — devuelve existencia si el pedido sigue sin pagar y se cancela.

La primera playera queda activa: Surreal Club Tee, regular $20, oversized $22, tallas M, L y XL, 8 piezas por variante, badge NEW DROP. Las fotos viven en `public/images/merch/`.

## Envío

El costo sale de `merch_settings` (una sola fila). Al instalar queda en $0. Se cambia en Admin → Surreal Merch → Envío. El checkout no acepta un costo enviado por el navegador.

Un pedido sin pagar deja la existencia reservada hasta que el cliente arma otro checkout o alguien lo cancela en Admin → Surreal Merch → Pedidos.

## Admin

`/admin/merch` es solo para el rol administrador. Desde ahí se crean productos, variantes, fotos, categorías y el costo de envío. Las fotos nuevas van al bucket `merch-images` por la API de admin, con la service role. El navegador no escribe en Storage.
