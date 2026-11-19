import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE } from "@/lib/adminAuth";
import { resolveStaffFromToken, type StaffSession } from "@/lib/staff/resolve";
import type { StaffRole } from "@/lib/staff/access";

export type { StaffSession };
export { BOOTSTRAP_USERNAME, resolveStaffFromToken } from "@/lib/staff/resolve";

export async function resolveStaffSession(): Promise<StaffSession | null> {
  const token = cookies().get(ADMIN_SESSION_COOKIE)?.value;
  return resolveStaffFromToken(token);
}

export async function requireStaff(roles?: readonly StaffRole[]) {
  const session = await resolveStaffSession();
  if (!session) {
    return {
      session: null,
      response: NextResponse.json({ error: "No autorizado" }, { status: 401 }),
    };
  }
  if (roles && !roles.includes(session.role)) {
    return {
      session,
      response: NextResponse.json({ error: "No tenés permiso para esto" }, { status: 403 }),
    };
  }
  return { session, response: null };
}
