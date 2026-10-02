-- Un solo pedido pendiente de pago por cliente: evita un segundo cobro
-- a precio lleno cuando el 15% ya quedó reservado en el primero.

WITH ranked AS (
  SELECT
    id,
    row_number() OVER (PARTITION BY customer_id ORDER BY created_at DESC) AS rn
  FROM orders
  WHERE status = 'pending_payment'
)
UPDATE orders o
SET status = 'abandoned', updated_at = now()
FROM ranked r
WHERE o.id = r.id AND r.rn > 1;

CREATE UNIQUE INDEX IF NOT EXISTS orders_one_pending_payment_per_customer
  ON orders (customer_id)
  WHERE status = 'pending_payment';
