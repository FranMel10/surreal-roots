import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { merchProductSchema } from "@/lib/merch/schema";
import { saveMerchProduct } from "@/lib/merch/saveProduct";

export async function POST(req: NextRequest) {
  const parsed = merchProductSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Revisá los datos del producto." }, { status: 400 });
  }

  const supabase = createServiceClient();
  const result = await saveMerchProduct(supabase, parsed.data);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ id: result.id });
}
