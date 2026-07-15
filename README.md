# Surreal Roots Coffee

App exclusiva de Surreal Roots Coffee (single-tenant — sin capa multi-negocio).
Next.js + Supabase + Wompi, con verificación por WhatsApp de **costo cero**.

## Cómo funciona la verificación (importante)

Desde julio 2025 Meta cobra por cada mensaje de WhatsApp que un negocio
**envía** (incluyendo los códigos de autenticación/OTP). Pero **recibir**
mensajes siempre fue y sigue siendo gratis, sin límite.

Por eso invertimos el flujo:

1. El cliente escribe su número en `/order/phone`.
2. Generamos un código de 6 dígitos y un link `wa.me/TU_NUMERO?text=CODIGO`.
3. El cliente toca **"Verificar por WhatsApp"** → se le abre WhatsApp con el
   mensaje ya escrito → solo da **Enviar**.
4. Ese mensaje entra a nuestro webhook (`/api/webhooks/whatsapp`), gratis.
5. Comparamos el código, marcamos la verificación como confirmada, y creamos
   el perfil del cliente automáticamente con el número real desde el que
   escribió.
6. El frontend hace polling (`/order/verify`) hasta ver que quedó verificado.

No usamos Twilio ni ningún BSP de pago — solo el número de WhatsApp Business
gratuito de Meta y su webhook.

### Setup del número de WhatsApp Business (gratis)

1. Creá una cuenta en [Meta for Developers](https://developers.facebook.com/)
2. Creá una app tipo "Business", agregá el producto **WhatsApp**
3. Conectá (o reclamá) tu número de WhatsApp Business
4. En **Configuration → Webhooks**, apuntá a
   `https://tu-dominio.com/api/webhooks/whatsapp`
5. Usá el mismo valor en `WHATSAPP_WEBHOOK_VERIFY_TOKEN` (lo inventás vos,
   es solo para el handshake) y en el `.env.local`
6. Suscribite al campo `messages`

## Variables de entorno

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
WHATSAPP_BUSINESS_NUMBER=50370000000       # tu número, sin '+' ni espacios
WHATSAPP_WEBHOOK_VERIFY_TOKEN=algo-secreto  # lo inventás vos
```

## Lo que ya está armado

- **Landing** (`/`) — hero + CTA "Ordenar ahora", con dark/light mode.
- **Flujo de orden**: `/order` → Pickup/Delivery → sucursal o dirección →
  teléfono → verificación por WhatsApp (gratis) → perfil automático.
- **Motor de loyalty** (`lib/loyalty/engine.ts`): cuenta pedidos y aplica
  las reglas activas configuradas en el portal.
- **Portal Surreal** (`/portal`) — lista las reglas de loyalty configuradas
  (ej: "Prensa francesa cada 15 pedidos", "10% de descuento cada 5 pedidos").
- **Schema de Supabase** en `supabase/schema.sql` — single-tenant, con RLS.

## Lo que falta (de más fácil a más difícil)

1. Correr `supabase/schema.sql` en tu proyecto Supabase.
2. Configurar el número de WhatsApp Business (ver arriba) y probar el
   flujo de verificación end-to-end.
3. Catálogo de productos (`/menu`) — café, pastelería, y utensilios como la
   prensa francesa — con carrito.
4. Checkout + Wompi — crear la orden en `pending_payment`, generar el
   link/widget de pago, y un webhook (`/api/webhooks/wompi`) que la marque
   `paid` y dispare `loyalty_transactions`.
5. Formulario de reglas en el Portal (crear/editar/desactivar) — ahora
   mismo el portal solo lee.
6. Auth de admin con Clerk en `/portal`.
7. Sesión de cliente después de verificar (cookie propia).
8. Responsive final + pulido visual, listo para cuando esto pase a app.

## Deploy

Vercel desde el día 1 — push frecuente a producción, validando cada pieza
antes de avanzar a la siguiente.
