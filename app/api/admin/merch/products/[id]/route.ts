import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { merchProductSchema } from "@/lib/merch/schema";
import { saveMerchProduct } from "@/lib/merch/saveProduct";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const parsed = merchProductSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Revisá los datos del producto." }, { status: 400 });
  }

  const supabase = createServiceClient();
  const result = await saveMerchProduct(supabase, parsed.data, params.id);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ id: result.id });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const supabase = createServiceClient();
  const { count } = await supabase
    .from("merch_order_items")
    .select("id", { count: "exact", head: true })
    .eq("product_id", params.id);

  if ((count ?? 0) > 0) {
    const { error } = await supabase.from("merch_products").update({ status: "archived" }).eq("id", params.id);
    if (error) return NextResponse.json({ error: "No se pudo archivar." }, { status: 500 });
    return NextResponse.json({ archived: true });
  }

  const { error } = await supabase.from("merch_products").delete().eq("id", params.id);
  if (error) {
    await supabase.from("merch_products").update({ status: "archived" }).eq("id", params.id);
    return NextResponse.json({ archived: true });
  }
  return NextResponse.json({ deleted: true });
}
