import { NextRequest, NextResponse } from "next/server";
import { getCurrentCustomerId } from "@/lib/customer";
import { createServiceClient } from "@/lib/supabase/server";
import { resumeOrderPayment } from "@/lib/orders/resumePayment";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const customerId = await getCurrentCustomerId();
  if (!customerId) {
    return NextResponse.json({ error: "Entrá con tu correo para continuar" }, { status: 401 });
  }

  const result = await resumeOrderPayment(createServiceClient(), {
    customerId,
    orderId: params.id,
    origin: req.nextUrl.origin,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({ urlEnlace: result.urlEnlace });
}
