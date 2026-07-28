-- Cashback automático al pagar: conecta el motor de cashback_rules /
-- cashback_transactions (ya existentes) al webhook de Wompi. No se crean
-- tablas nuevas — customers.cashback_balance y cashback_transactions ya
-- cubrían casi todo esto.

alter table customers add column if not exists total_earned numeric(10,2) default 0;

-- Actualiza la tasa base de 1% (seed original) a 5%, que es la tasa con la
-- que arranca el cashback automático.
update cashback_rules set rate_percent = 5.00 where name = 'Base';

-- Incremento atómico de balance: evita condiciones de carrera si dos pagos
-- del mismo cliente se procesan casi al mismo tiempo (select+update desde
-- la app no sería atómico). total_earned solo sube (histórico), aunque en
-- el futuro se inserten montos negativos por canjes ('redeem').
create or replace function increment_cashback_balance(p_customer_id uuid, p_amount numeric)
returns numeric
language plpgsql
as $$
declare
  v_new_balance numeric;
begin
  update customers
  set cashback_balance = cashback_balance + p_amount,
      total_earned = total_earned + greatest(p_amount, 0)
  where id = p_customer_id
  returning cashback_balance into v_new_balance;

  return v_new_balance;
end;
$$;
