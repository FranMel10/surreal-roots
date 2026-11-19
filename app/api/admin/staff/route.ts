import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import { STAFF_ROLES } from "@/lib/staff/access";
import { hashPassword } from "@/lib/staff/password";
import { requireStaff } from "@/lib/staff/session";

const bodySchema = z.object({
  name: z.string().trim().min(2).max(80),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9][a-z0-9._-]{1,38}$/, "El usuario usa letras, números, punto o guion"),
  password: z.string().min(8).max(72),
  role: z.enum(STAFF_ROLES),
});

export async function POST(req: NextRequest) {
  const auth = await requireStaff(["admin"]);
  if (auth.response) return auth.response;

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const usernameIssue = parsed.error.issues.find((issue) => issue.path[0] === "username");
    const passwordIssue = parsed.error.issues.find((issue) => issue.path[0] === "password");
    if (passwordIssue) {
      return NextResponse.json({ error: "La contraseña necesita al menos 8 caracteres" }, { status: 400 });
    }
    if (usernameIssue) {
      return NextResponse.json({ error: usernameIssue.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Revisá el nombre, el usuario y el rol" }, { status: 400 });
  }

  const supabase = createServiceClient();
  const { error } = await supabase.from("staff_users").insert({
    name: parsed.data.name,
    username: parsed.data.username,
    password_hash: hashPassword(parsed.data.password),
    role: parsed.data.role,
  });

  if (error?.code === "23505") {
    return NextResponse.json({ error: "Ese usuario ya existe" }, { status: 409 });
  }
  if (error) {
    return NextResponse.json({ error: "No se pudo crear el acceso" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
