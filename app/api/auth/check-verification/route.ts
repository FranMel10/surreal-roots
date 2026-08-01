import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import {
  orderContextCookieValue,
  customerSessionCookieOptions,
  orderContextCookieOptions,
  SESSION_COOKIE_NAMES,
} from "@/lib/session";

export async function GET(req: NextRequest) {
  const verificationId = req.nextUrl.searchParams.get("id");
  if (!verificationId) {
    return NextResponse.json({ error: "Falta el id de verificación" }, { status: 400 });
  }

  const supabase = createServiceClient();
  const { data: verification } = await supabase
    .from("whatsapp_verifications")
    .select("verified_at, matched_from_number")
    .eq("id", verificationId)
    .single();

  if (!verification?.verified_at) {
    return NextResponse.json({ verified: false });
  }

  const { data: customer } = await supabase
    .from("customers")
    .select("*")
    .eq("phone_number", verification.matched_from_number)
    .single();

  const res = NextResponse.json({ verified: true, customer });

  if (customer) {
    res.cookies.set(SESSION_COOKIE_NAMES.customerId, customer.id, customerSessionCookieOptions());

    const locationId = req.nextUrl.searchParams.get("location");
    const address = req.nextUrl.searchParams.get("address");
    const orderContext = orderContextCookieValue({ locationId, address });
    if (orderContext) {
      res.cookies.set(SESSION_COOKIE_NAMES.orderContext, orderContext, orderContextCookieOptions());
    }
  }

  return res;
}
