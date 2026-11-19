import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import { STAFF_ROLES } from "@/lib/staff/access";
import { hashPassword } from "@/lib/staff/password";
import { requireStaff } from "@/lib/staff/session";

const bodySchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    role: z.enum(STAFF_ROLES).optional(),
    active: z.boolean().optional(),
    password: z.string().min(8).max(72).optional(),
  })
  .refine((value) => value.name || value.role || value.active !== undefined || value.password, {
    message: "No hay cambios",
  });

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireStaff(["admin"]);
  if (auth.response) return auth.response;

  const id = z.string().uuid().safeParse(params.id);
  if (!id.success) {
    return NextResponse.json({ error: "Persona desconocida" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const passwordIssue = parsed.error.issues.find((issue) => issue.path[0] === "password");
    if (passwordIssue) {
      return NextResponse.json({ error: "La contraseña necesita al menos 8 caracteres" }, { status: 400 });
    }
    return NextResponse.json({ error: "No hay cambios para guardar" }, { status: 400 });
  }

  const supabase = createServiceClient();
  const { data: current, error: currentError } = await supabase
    .from("staff_users")
    .select("id, role, active")
    .eq("id", id.data)
    .maybeSingle();

  if (currentError || !current) {
    return NextResponse.json({ error: "No encontré a esa persona" }, { status: 404 });
  }

  const demotesAdmin = parsed.data.role !== undefined && parsed.data.role !== "admin";
  const deactivates = parsed.data.active === false;
  const removesAdmin = current.role === "admin" && current.active && (demotesAdmin || deactivates);

  if (removesAdmin) {
    const { count } = await supabase
      .from("staff_users")
      .select("id", { count: "exact", head: true })
      .eq("role", "admin")
      .eq("active", true);

    if ((count ?? 0) <= 1) {
      return NextResponse.json(
        { error: "Tiene que quedar al menos un administrador activo" },
        { status: 409 }
      );
    }
  }

  const update: {
    name?: string;
    role?: string;
    active?: boolean;
    password_hash?: string;
    updated_at: string;
  } = { updated_at: new Date().toISOString() };

  if (parsed.data.name) update.name = parsed.data.name;
  if (parsed.data.role) update.role = parsed.data.role;
  if (parsed.data.active !== undefined) update.active = parsed.data.active;
  if (parsed.data.password) update.password_hash = hashPassword(parsed.data.password);

  const { error } = await supabase.from("staff_users").update(update).eq("id", id.data);
  if (error) {
    return NextResponse.json({ error: "No se pudo guardar" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
