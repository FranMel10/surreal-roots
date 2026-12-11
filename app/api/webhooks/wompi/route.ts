import { createHmac, timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

type ServiceClient = ReturnType<typeof createServiceClient>;

// https://docs.wompi.sv/webhook/validar-webhook — el header wompi_hash es el
// HMAC-SHA256 (hex) del body crudo, usando el API Secret como clave. Hay que
// leer el body como texto ANTES de parsearlo: si se re-serializa el JSON el
// hash ya no coincide (espaciado/orden de keys puede variar).
function isValidWompiSignature(rawBody: string, receivedHash: string | null): boolean {
  const secret = process.env.WOMPI_API_SECRET;
  if (!secret || !receivedHash) return false;

  const expectedHex = createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");

  const expected = Buffer.from(expectedHex, "hex");
  const received = Buffer.from(receivedHash, "hex");
  if (expected.length !== received.length) return false;

  return timingSafeEqual(expected, received);
}

// Payload documentado en https://docs.wompi.sv/webhook/definicion-webhook —
// la doc no enumera todos los valores posibles de ResultadoTransaccion, así
// que solo tratamos "ExitosaAprobada" como pago exitoso; cualquier otro
// valor se ignora (no marca la orden como paid) hasta confirmar el resto.
type WompiWebhookPayload = {
  IdTransaccion: string;
  ResultadoTransaccion: string;
  EnlacePago?: {
    Id: number;
    IdentificadorEnlaceComercio: string;
  };
};

type CashbackRule = {
  id: string;
  rate_percent: number;
  day_of_week: number | null;
  start_date: string | null;
  end_date: string | null;
  min_purchase_amount: number;
};

// cashback_rules soporta promos por día de semana / rango de fechas / monto
// mínimo (ver Portal Surreal). Entre las reglas activas que aplican hoy para
// este total, se usa la de mayor rate_percent.
async function pickApplicableCashbackRule(
  supabase: ServiceClient,
  orderTotal: number
): Promise<CashbackRule | null> {
  const { data: rules } = await supabase
    .from("cashback_rules")
    .select("id, rate_percent, day_of_week, start_date, end_date, min_purchase_amount")
    .eq("active", true);

  if (!rules || rules.length === 0) return null;

  const today = new Date();
  const todayIso = today.toISOString().slice(0, 10);
  const dayOfWeek = today.getDay(); // 0=domingo...6=sábado, igual que la columna

  const applicable = (rules as CashbackRule[]).filter((rule) => {
    if (rule.day_of_week != null && rule.day_of_week !== dayOfWeek) return false;
    if (rule.start_date && todayIso < rule.start_date) return false;
    if (rule.end_date && todayIso > rule.end_date) return false;
    if (rule.min_purchase_amount != null && orderTotal < rule.min_purchase_amount) return false;
    return true;
  });

  if (applicable.length === 0) return null;

  return applicable.reduce((best, rule) => (rule.rate_percent > best.rate_percent ? rule : best));
}

// Acredita cashback para una orden recién marcada 'paid'. Nunca debe hacer
// fallar el webhook: si algo sale mal acá, se loguea con el order_id para
// corregirlo a mano — el pago ya quedó registrado igual.
async function awardCashback(
  supabase: ServiceClient,
  order: { id: string; customer_id: string; total: number }
) {
  const rule = await pickApplicableCashbackRule(supabase, order.total);
  if (!rule) {
    console.warn(`Cashback: ninguna regla activa aplica para la orden ${order.id}, no se acredita nada.`);
    return;
  }

  const amount = Math.round(order.total * (rule.rate_percent / 100) * 100) / 100;
  if (amount <= 0) return;

  const { data: newBalance, error: balanceError } = await supabase.rpc("increment_cashback_balance", {
    p_customer_id: order.customer_id,
    p_amount: amount,
  });

  if (balanceError || newBalance == null) {
    console.error(`Cashback: no se pudo acreditar balance para la orden ${order.id}:`, balanceError);
    return;
  }

  const { error: txError } = await supabase.from("cashback_transactions").insert({
    customer_id: order.customer_id,
    order_id: order.id,
    rule_id: rule.id,
    type: "earn",
    amount,
    balance_after: newBalance,
  });

  if (txError) {
    // El balance ya se incrementó pero la transacción no quedó registrada —
    // requiere revisión manual con este order_id.
    console.error(`Cashback: balance acreditado pero falló el registro de la transacción para la orden ${order.id}:`, txError);
  }
}

// Acredita puntos para una orden recién marcada 'paid': 500 puntos por cada $1
// del total. Mismo criterio de nunca hacer fallar el webhook: si algo sale mal
// acá, se loguea con el order_id para revisar a mano — el pago y el cashback
// ya quedaron registrados igual.
const POINTS_PER_DOLLAR = 500;

async function awardPoints(
  supabase: ServiceClient,
  order: { id: string; customer_id: string; total: number }
) {
  const amount = Math.floor(order.total * POINTS_PER_DOLLAR);
  if (amount <= 0) return;

  const { data: newBalance, error: balanceError } = await supabase.rpc("increment_points_balance", {
    p_customer_id: order.customer_id,
    p_amount: amount,
  });

  if (balanceError || newBalance == null) {
    console.error(`Puntos: no se pudo acreditar balance para la orden ${order.id}:`, balanceError);
    return;
  }

  const { error: txError } = await supabase.from("point_transactions").insert({
    customer_id: order.customer_id,
    order_id: order.id,
    type: "earn",
    amount,
    balance_after: newBalance,
  });

  if (txError) {
    // El balance ya se incrementó pero la transacción no quedó registrada —
    // requiere revisión manual con este order_id.
    console.error(`Puntos: balance acreditado pero falló el registro de la transacción para la orden ${order.id}:`, txError);
  }
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const receivedHash = req.headers.get("wompi_hash");

  if (!isValidWompiSignature(rawBody, receivedHash)) {
    return NextResponse.json({ error: "Firma inválida" }, { status: 401 });
  }

  let payload: WompiWebhookPayload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Payload inválido" }, { status: 400 });
  }

  const identificadorEnlaceComercio = payload.EnlacePago?.IdentificadorEnlaceComercio;
  const idEnlaceWompi = payload.EnlacePago?.Id != null ? String(payload.EnlacePago.Id) : null;

  if (!identificadorEnlaceComercio && !idEnlaceWompi) {
    return NextResponse.json({ received: true }); // no trae con qué correlacionar, se ignora
  }

 if (payload.ResultadoTransaccion === "ExitosaAprobada") {
    const supabase = createServiceClient();

    if (identificadorEnlaceComercio?.startsWith("merch-")) {
      await supabase
        .from("merch_orders")
        .update({
          payment_status: "paid",
          order_status: "confirmed",
          wompi_transaction_id: payload.IdTransaccion,
        })
        .eq("identificador_enlace_comercio", identificadorEnlaceComercio)
        .eq("payment_status", "pending");

      return NextResponse.json({ received: true });
    }

    // Busca por el identificador exacto de Wompi, sin filtrar todavía por
    // status — así se detecta tanto el caso normal (pending_payment) como
    // el caso raro donde el cliente reintentó y esta orden ya quedó
    // 'abandoned' antes de que este webhook llegara.
    let findQuery = supabase.from("orders").select("id, customer_id, total, status");

    findQuery = identificadorEnlaceComercio
      ? findQuery.eq("identificador_enlace_comercio", identificadorEnlaceComercio)
      : findQuery.eq("id_enlace_wompi", idEnlaceWompi as string);

    const { data: existingOrder } = await findQuery.maybeSingle();

    let order: { id: string; customer_id: string; total: number } | null = null;

    if (existingOrder && existingOrder.status !== "paid") {
      // Cubre tanto 'pending_payment' (caso normal) como 'abandoned' (el
      // cliente reintentó, pero este pago sí se procesó realmente): el
      // pago es real, así que la orden se marca pagada sin importar en
      // cuál de los dos estados haya quedado.
      const { data: updated, error: updateError } = await supabase
        .from("orders")
        .update({
          status: "paid",
          wompi_transaction_id: payload.IdTransaccion,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existingOrder.id)
        .neq("status", "paid") // evita reprocesar si el webhook llega duplicado
        .select("id, customer_id, total")
        .maybeSingle();

      if (!updateError && updated) {
        order = updated;

        if (existingOrder.status === "abandoned") {
          console.warn(
            `Pago recuperado: la orden ${order.id} estaba 'abandoned' por un reintento, pero este pago sí se procesó. Se marcó como paid.`
          );
        }
      }
    }

    if (order) {
      try {
        await awardCashback(supabase, order);
      } catch (err) {
        console.error(`Cashback: error inesperado procesando la orden ${order.id}:`, err);
      }

      try {
        await awardPoints(supabase, order);
      } catch (err) {
        console.error(`Puntos: error inesperado procesando la orden ${order.id}:`, err);
      }
    }
  }

  return NextResponse.json({ received: true });
}