"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ROLE_HINT, ROLE_LABEL, STAFF_ROLES, type StaffRole } from "@/lib/staff/access";

export type StaffMember = {
  id: string;
  name: string;
  username: string;
  role: StaffRole;
  active: boolean;
};

const inputClass =
  "w-full rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-sm outline-none focus:border-clay dark:bg-[var(--card)]";

export function StaffManager({
  initialStaff,
  bootstrapNote,
}: {
  initialStaff: StaffMember[];
  bootstrapNote: boolean;
}) {
  const router = useRouter();
  const [staff, setStaff] = useState(initialStaff);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<StaffRole>("inventory");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setStaff(initialStaff);
  }, [initialStaff]);

  async function createUser(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setSaving(true);
    const res = await fetch("/api/admin/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, username, password, role }),
    });
    setSaving(false);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error ?? "No se pudo crear el acceso");
      return;
    }
    setName("");
    setUsername("");
    setPassword("");
    router.refresh();
  }

  async function saveMember(member: StaffMember, nextPassword: string) {
    setError("");
    const res = await fetch(`/api/admin/staff/${member.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: member.name,
        role: member.role,
        active: member.active,
        ...(nextPassword ? { password: nextPassword } : {}),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error ?? "No se pudo guardar");
      return;
    }
    router.refresh();
  }

  return (
    <div className="grid gap-4">
      {bootstrapNote ? (
        <p className="rounded-2xl border border-[var(--border)] bg-[#F6F1EA] p-4 text-sm dark:bg-black/20">
          Vos entrás como <span className="font-medium">francisco</span> con la contraseña del servidor.
          Si creás ese mismo usuario acá, desde entonces vale la contraseña que le pongas en esta pantalla.
        </p>
      ) : null}

      <form
        onSubmit={createUser}
        className="rounded-2xl border border-[var(--border)] bg-white p-4 shadow-[0_8px_24px_rgba(33,21,17,0.04)] dark:bg-[var(--card)]"
      >
        <h3 className="font-medium">Nuevo acceso</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm">
            Nombre
            <input value={name} onChange={(event) => setName(event.target.value)} required className={inputClass} />
          </label>
          <label className="grid gap-1 text-sm">
            Usuario
            <input
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              required
              className={inputClass}
            />
          </label>
          <label className="grid gap-1 text-sm">
            Contraseña
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              required
              className={inputClass}
            />
          </label>
          <label className="grid gap-1 text-sm">
            Rol
            <select
              value={role}
              onChange={(event) => setRole(event.target.value as StaffRole)}
              className={inputClass}
            >
              {STAFF_ROLES.map((item) => (
                <option key={item} value={item}>
                  {ROLE_LABEL[item]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="mt-2 text-sm text-espresso-400 dark:text-espresso-100">{ROLE_HINT[role]}</p>
        {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
        <button
          type="submit"
          disabled={saving}
          className="mt-4 rounded-xl bg-espresso-900 px-4 py-2.5 text-sm font-medium text-cream disabled:opacity-50"
        >
          {saving ? "Guardando..." : "Crear acceso"}
        </button>
      </form>

      {staff.length === 0 ? (
        <p className="text-sm text-espresso-400 dark:text-espresso-100">Todavía no hay accesos guardados.</p>
      ) : (
        staff.map((member) => (
          <StaffCard
            key={member.id}
            member={member}
            onChange={(next) => setStaff((current) => current.map((item) => (item.id === next.id ? next : item)))}
            onSave={saveMember}
          />
        ))
      )}
    </div>
  );
}

function StaffCard({
  member,
  onChange,
  onSave,
}: {
  member: StaffMember;
  onChange: (member: StaffMember) => void;
  onSave: (member: StaffMember, password: string) => Promise<void>;
}) {
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);

  return (
    <article className="rounded-2xl border border-[var(--border)] bg-white p-4 dark:bg-[var(--card)]">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">
          Nombre
          <input
            value={member.name}
            onChange={(event) => onChange({ ...member, name: event.target.value })}
            className={inputClass}
          />
        </label>
        <div className="grid gap-1 text-sm">
          Usuario
          <p className="rounded-xl border border-[var(--border)] px-3 py-2">{member.username}</p>
        </div>
        <label className="grid gap-1 text-sm">
          Rol
          <select
            value={member.role}
            onChange={(event) => onChange({ ...member, role: event.target.value as StaffRole })}
            className={inputClass}
          >
            {STAFF_ROLES.map((item) => (
              <option key={item} value={item}>
                {ROLE_LABEL[item]}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          Nueva contraseña
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Dejar en blanco para no cambiarla"
            className={inputClass}
          />
        </label>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={member.active}
            onChange={(event) => onChange({ ...member, active: event.target.checked })}
          />
          Activo
        </label>
        <button
          type="button"
          disabled={saving}
          onClick={async () => {
            setSaving(true);
            await onSave(member, password);
            setSaving(false);
            setPassword("");
          }}
          className="rounded-xl bg-espresso-900 px-4 py-2 text-sm font-medium text-cream disabled:opacity-50"
        >
          {saving ? "Guardando..." : "Guardar"}
        </button>
      </div>
      <p className="mt-2 text-sm text-espresso-400 dark:text-espresso-100">{ROLE_HINT[member.role]}</p>
    </article>
  );
}
