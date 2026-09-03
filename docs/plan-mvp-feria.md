# Surreal Roots — plan de trabajo (agosto–septiembre 2026)

Documento de contexto a partir de la conversación del 28 ago 2026.
Objetivo: cerrar el MVP comercial y la oferta de feria este mes; la identidad Surreal viene después.

## Producto

App single-tenant (Next.js + Supabase + Wompi) para Surreal Roots Coffee en El Salvador.
Ciclo: registro por WhatsApp (OTP invertido, costo cero) → catálogo → pago Wompi → cashback + puntos → canje en local (código validado por admin) → comercios aliados.

Identidad futura (no bloquear la feria): ruleta diaria, biblioteca de datos curiosos, niveles Explorador → Leyenda Surreal.

## Qué ya está en el código

- Landing, flujo de orden (pickup/delivery), verificación WhatsApp, sesión cookie `sr_customer_id`.
- Catálogo, carrito, checkout, confirmación, webhook Wompi (firma HMAC).
- Al pagar: cashback según regla activa de mayor % + puntos (1 pt por cada $1, floor).
- Portal: saldo cashback, puntos, recompensas, pedidos, aliados.
- Canje de **puntos** con código único + validador admin.
- Aliados: directorio, beneficios, cupones, referidos.
- Admin: productos, categorías, aliados, recompensas, pedidos, usuarios, lista de reglas de cashback (sin formulario).
- Login admin propio (HMAC), no Clerk.

El README del repo está desactualizado (lista como faltante cosas que ya existen).
`schema.sql` no incluye puntos/rewards (`points_balance`, `rewards`, `point_transactions`, `redeem_reward`): viven en Supabase.

## Huecos vs el plan de 14 días

| Bloque | Estado |
|---|---|
| Infra (Next, Supabase, Vercel) | Hecho |
| Perfil (cumple, ciudad, dirección, logout) | Solo nombre + teléfono; logout “en construcción” |
| Tienda / Wompi / historial pedidos | Hecho |
| Cashback automático | Se acredita; no se **gasta** en checkout; historial en API sin UI |
| Aliados / canje de puntos | Hecho |
| Admin CRUD completo | Home y nav rotos; reglas cashback solo lectura |
| Cumpleaños automático | No existe |
| Ruleta / biblioteca / niveles | No existen (ruleta es overlay) |
| PWA, pulido, SEO, pruebas feria | No |

V2 (push, QR físico, sellos, ranking, membresías, IA, podcast): **no este mes**.

## Oferta de feria (prioridad absoluta)

1. La web se puede “descargar” (PWA / agregar a inicio).
2. Crear perfil → código de **café gratis** en la feria (un uso, validable en admin).
3. **15%** en una libra de café (propuesta: una vez por cliente).
4. Esa primera libra genera cashback (ya ocurre si Wompi marca `paid`).
5. Ese cashback se **aplica en la próxima compra** (hoy el botón Canjear no hace nada).
6. El % de cashback se edita en el panel admin (formulario, no solo lista).

Tres palancas distintas: código de café, descuento de catálogo, saldo cashback. No mezclarlas en la UI.

## Orden de trabajo (empezar 29 ago)

**Semana A — loop de dinero + feria (sí o sí)**

- PWA instalable (incluir instrucciones iOS).
- Perfil: nombre, cumpleaños; logout real.
- Reward de bienvenida: café feria al verificar WhatsApp.
- 15% en primera libra.
- Aplicar cashback en checkout (`discount_applied` + transacción `redeem`) e historial en el portal.
- Admin: editar % cashback; arreglar home/nav; validar códigos de feria.
- Alinear schema del repo con puntos/rewards.
- Prueba punta a punta: WhatsApp + Wompi + canje en local.

**Semana B — identidad Surreal (solo si A está estable)**

- Ruleta: casi siempre puntos chicos o una historia; cashback/café/descuento ~1 en 5.000 vueltas globales.
- Biblioteca (café, arte, psicología, música, historia, cine) + datos descubiertos.
- Niveles Explorador → Catador → Barista → Maestro → Leyenda Surreal.
- Cupón de cumpleaños.
- Pulido visual (skeletons, mobile).

Si Semana A se atrasa, se come Semana B. La feria no espera a la ruleta.

## Decisiones pendientes (confirmar al arrancar)

- ¿El 15% es una vez por cliente o por pedido?
- ¿El café feria es un código al verificar WhatsApp (un perfil = un café)?
- ¿El cashback se puede usar parcial o todo-o-nada?
- Porcentaje base de cashback: se discute después; debe ser editable en admin.
