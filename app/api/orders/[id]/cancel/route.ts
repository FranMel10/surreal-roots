import { NextRequest, NextResponse } from "next/server";
import { getCurrentCustomerId } from "@/lib/customer";
import { createServiceClient } from "@/lib/supabase/server";
import { cancelUnpaidOrder } from "@/lib/orders/cancelUnpaidOrder";

export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  const customerId = await getCurrentCustomerId();
  if (!customerId) {
    return NextResponse.json({ error: "Entrá con tu correo para continuar" }, { status: 401 });
  }

  const result = await cancelUnpaidOrder(createServiceClient(), customerId, params.id);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({ ok: true });
}
