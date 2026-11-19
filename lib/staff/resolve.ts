import { readAdminSessionToken } from "@/lib/adminAuth";
import { createServiceClient } from "@/lib/supabase/server";
import { isStaffRole, type StaffRole } from "@/lib/staff/access";

export const BOOTSTRAP_USERNAME = "francisco";

export type StaffSession = {
  id: string | null;
  username: string;
  name: string;
  role: StaffRole;
};

export async function resolveStaffFromToken(token: string | undefined | null): Promise<StaffSession | null> {
  const payload = await readAdminSessionToken(token);
  if (!payload) return null;

  if (!payload.sub || payload.sub === "bootstrap") {
    return {
      id: null,
      username: BOOTSTRAP_USERNAME,
      name: payload.name || "Francisco",
      role: "admin",
    };
  }

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("staff_users")
    .select("id, username, name, role, active")
    .eq("id", payload.sub)
    .maybeSingle();

  if (error || !data?.active || !isStaffRole(data.role)) return null;

  return {
    id: data.id,
    username: data.username,
    name: data.name,
    role: data.role,
  };
}
