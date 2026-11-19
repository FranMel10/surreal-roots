import { timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSessionToken, ADMIN_SESSION_COOKIE } from "@/lib/adminAuth";
import { createServiceClient } from "@/lib/supabase/server";
import { clientIp, isRateLimited } from "@/lib/security/rateLimit";
import { isStaffRole } from "@/lib/staff/access";
import { verifyPassword } from "@/lib/staff/password";
import { BOOTSTRAP_USERNAME } from "@/lib/staff/resolve";

const bodySchema = z.object({
  username: z.string().trim().min(1).max(40),
  password: z.string().min(1).max(72),
});

function passwordMatches(given: string, expected: string) {
  const left = Buffer.from(given);
  const right = Buffer.from(expected);
  if (left.length !== right.length) {
    timingSafeEqual(right, right);
    return false;
  }
  return timingSafeEqual(left, right);
}

function sessionCookie(token: string) {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}

export async function POST(req: NextRequest) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Escribí tu usuario y tu contraseña" }, { status: 400 });
  }

  const username = parsed.data.username.toLowerCase();
  const password = parsed.data.password;
  const expected = process.env.ADMIN_PASSWORD ?? "";

  const supabase = createServiceClient();
  if (await isRateLimited(supabase, `admin-login:${clientIp(req)}`, 8, 15 * 60 * 1000)) {
    return NextResponse.json({ error: "Demasiados intentos. Esperá unos minutos." }, { status: 429 });
  }

  const { data: staff, error } = await supabase
    .from("staff_users")
    .select("id, name, role, active, password_hash")
    .eq("username", username)
    .maybeSingle();

  if (error) {
    const missingTable = error.code === "42P01" || error.message.includes("staff_users");
    if (missingTable && username === BOOTSTRAP_USERNAME && expected && passwordMatches(password, expected)) {
      return sessionCookie(
        await createAdminSessionToken({ sub: "bootstrap", role: "admin", name: "Francisco" })
      );
    }
    return NextResponse.json({ error: "No se pudo verificar el equipo" }, { status: 500 });
  }

  if (staff) {
    const passwordOk = verifyPassword(password, staff.password_hash);
    if (!passwordOk || !staff.active || !isStaffRole(staff.role)) {
      return NextResponse.json({ error: "Usuario o contraseña incorrectos" }, { status: 401 });
    }
    return sessionCookie(
      await createAdminSessionToken({ sub: staff.id, role: staff.role, name: staff.name })
    );
  }

  if (username === BOOTSTRAP_USERNAME && expected && passwordMatches(password, expected)) {
    return sessionCookie(
      await createAdminSessionToken({ sub: "bootstrap", role: "admin", name: "Francisco" })
    );
  }

  return NextResponse.json({ error: "Usuario o contraseña incorrectos" }, { status: 401 });
}
