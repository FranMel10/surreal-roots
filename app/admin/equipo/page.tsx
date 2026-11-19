import { StaffManager, type StaffMember } from "@/components/admin/StaffManager";
import { createServiceClient } from "@/lib/supabase/server";
import { isStaffRole } from "@/lib/staff/access";
import { resolveStaffSession } from "@/lib/staff/session";

export const dynamic = "force-dynamic";

export default async function AdminEquipoPage() {
  const session = await resolveStaffSession();
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("staff_users")
    .select("id, name, username, role, active")
    .order("name", { ascending: true });

  const staff: StaffMember[] = (data ?? []).flatMap((row) =>
    isStaffRole(row.role)
      ? [{ id: row.id, name: row.name, username: row.username, role: row.role, active: row.active }]
      : []
  );

  return (
    <div className="px-4 py-5 sm:px-6 lg:px-8 lg:py-8 max-w-3xl">
      <h2 className="font-display text-3xl sm:text-4xl leading-none">Equipo</h2>
      <p className="mt-2 mb-5 text-sm text-espresso-400 dark:text-espresso-100">
        Cada persona entra con su usuario. El menú muestra solo lo que le corresponde.
      </p>
      {error ? (
        <p className="text-sm text-red-600">No se pudo cargar el equipo. Falta aplicar la migración de accesos.</p>
      ) : (
        <StaffManager initialStaff={staff} bootstrapNote={!session?.id} />
      )}
    </div>
  );
}
