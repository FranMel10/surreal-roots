-- Soporte para el webhook de Wompi: correlaciona la notificación entrante
-- (EnlacePago.IdentificadorEnlaceComercio / EnlacePago.Id) con la orden.
-- No se crea tabla nueva — orders ya cubre status/wompi_transaction_id/total.
alter table orders add column if not exists identificador_enlace_comercio text;
alter table orders add column if not exists id_enlace_wompi text;
alter table orders add column if not exists updated_at timestamptz default now();

create index if not exists idx_orders_identificador_enlace_comercio
  on orders (identificador_enlace_comercio);
