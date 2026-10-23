import type { createServiceClient } from "@/lib/supabase/server";

type ServiceClient = ReturnType<typeof createServiceClient>;

export function normalizeVoucherCode(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const code = raw.trim().toUpperCase().replace(/\s+/g, "");
  if (!/^[A-Z0-9-]{3,24}$/.test(code)) return null;
  return code;
}

export async function claimDiscountVoucher(
  supabase: ServiceClient,
  params: { voucherId: string; orderId: string; customerId: string; amount: number }
): Promise<boolean> {
  const { data, error } = await supabase.rpc("claim_discount_voucher", {
    p_voucher_id: params.voucherId,
    p_order_id: params.orderId,
    p_customer_id: params.customerId,
    p_amount: params.amount,
  });

  if (error) {
    console.error("No se pudo reservar el voucher:", error);
    return false;
  }

  return data === true;
}

export async function releaseDiscountVoucher(supabase: ServiceClient, orderId: string) {
  const { error } = await supabase.rpc("release_discount_voucher", { p_order_id: orderId });
  if (error) {
    console.error(`No se pudo liberar el voucher del pedido ${orderId}:`, error);
  }
}
