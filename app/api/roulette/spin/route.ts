import { NextResponse } from "next/server";
import { getCurrentCustomerId } from "@/lib/customer";
import { createServiceClient } from "@/lib/supabase/server";
import { spinRoulette } from "@/lib/roulette/spin";

export async function POST() {
  const customerId = await getCurrentCustomerId();
  if (!customerId) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const supabase = createServiceClient();
  const spun = await spinRoulette(supabase, customerId);
  if (!spun.ok) {
    return NextResponse.json({ error: spun.error, nextAt: spun.nextAt }, { status: spun.status });
  }

  return NextResponse.json({ result: spun.result });
}
