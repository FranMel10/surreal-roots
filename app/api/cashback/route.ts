import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { getCurrentCustomerId } from "@/lib/customer";

export async function GET() {
  const customerId = await getCurrentCustomerId();
  if (!customerId) {
    return NextResponse.json({ error: "Sesión inválida" }, { status: 401 });
  }

  const supabase = createServiceClient();

  const [{ data: customer }, { data: transactions }] = await Promise.all([
    supabase
      .from("customers")
      .select("cashback_balance, total_earned")
      .eq("id", customerId)
      .single(),
    supabase
      .from("cashback_transactions")
      .select("id, order_id, type, amount, balance_after, created_at")
      .eq("customer_id", customerId)
      .order("created_at", { ascending: false }),
  ]);

  if (!customer) {
    return NextResponse.json({ error: "Cliente no encontrado" }, { status: 404 });
  }

  return NextResponse.json({
    balance: customer.cashback_balance,
    totalEarned: customer.total_earned,
    transactions: transactions ?? [],
  });
}
