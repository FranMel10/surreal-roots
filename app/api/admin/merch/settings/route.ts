import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";

const schema = z.object({
  shippingCost: z.number().nonnegative().max(500),
});

export async function PATCH(req: NextRequest) {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "El costo de envío no es válido." }, { status: 400 });
  }

  const supabase = createServiceClient();
  const { error } = await supabase
    .from("merch_settings")
    .update({ shipping_cost: parsed.data.shippingCost })
    .eq("id", 1);

  if (error) return NextResponse.json({ error: "No se pudo guardar el envío." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
