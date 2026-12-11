export const STAFF_ROLES = ["admin", "inventory", "purchasing", "finance"] as const;

export type StaffRole = (typeof STAFF_ROLES)[number];

export function isStaffRole(value: unknown): value is StaffRole {
  return typeof value === "string" && (STAFF_ROLES as readonly string[]).includes(value);
}

export const ROLE_LABEL: Record<StaffRole, string> = {
  admin: "Administrador",
  inventory: "Inventario",
  purchasing: "Compras",
  finance: "Finanzas",
};

export const ROLE_HINT: Record<StaffRole, string> = {
  admin: "Ve toda la operación, la tienda y el equipo.",
  inventory: "Existencias, empaque, ferias y solicitudes. Ve las ventas. No ve la caja.",
  purchasing: "Proveedores, órdenes y costos. No confirma la recepción física ni ve la caja.",
  finance: "Presupuestos, caja chica y gastos. No mueve inventario.",
};

export type AdminNavItem = {
  href: string;
  label: string;
  exact?: boolean;
  roles: readonly StaffRole[];
};

const ALL_ROLES = STAFF_ROLES;

export const ADMIN_NAV: readonly AdminNavItem[] = [
  { href: "/admin", label: "Inicio", exact: true, roles: ALL_ROLES },
  { href: "/admin/pedidos", label: "Pedidos", roles: ["admin", "inventory"] },
  { href: "/admin/ventas", label: "Ventas", roles: ["admin", "inventory"] },
  { href: "/admin/inventario", label: "Inventario", roles: ["admin", "inventory", "purchasing"] },
  { href: "/admin/produccion", label: "Producción", roles: ["admin", "inventory"] },
  { href: "/admin/ferias", label: "Ferias", roles: ["admin", "inventory", "purchasing"] },
  { href: "/admin/compras", label: "Compras", roles: ["admin", "inventory", "purchasing", "finance"] },
  { href: "/admin/finanzas", label: "Finanzas", roles: ["admin", "finance"] },
  { href: "/admin/productos", label: "Productos", roles: ["admin"] },
  { href: "/admin/merch", label: "Surreal Merch", roles: ["admin"] },
  { href: "/admin/categorias", label: "Categorías", roles: ["admin"] },
  { href: "/admin/cashback-rules", label: "Cashback", roles: ["admin"] },
  { href: "/admin/vouchers", label: "Vouchers", roles: ["admin"] },
  { href: "/admin/recompensas", label: "Recompensas", roles: ["admin"] },
  { href: "/admin/usuarios", label: "Usuarios", roles: ["admin"] },
  { href: "/admin/aliados", label: "Aliados", roles: ["admin"] },
  { href: "/admin/aliados/validar", label: "Validar", roles: ["admin"] },
  { href: "/admin/equipo", label: "Equipo", roles: ["admin"] },
];

export function navForRole(role: StaffRole): AdminNavItem[] {
  return ADMIN_NAV.filter((item) => item.roles.includes(role));
}

export function canAccessPath(pathname: string, role: StaffRole): boolean {
  if (pathname === "/admin/login") return true;

  const matches = ADMIN_NAV.filter((item) =>
    item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`)
  );

  if (matches.length === 0) return role === "admin";

  const best = matches.reduce((current, item) => (item.href.length > current.href.length ? item : current));
  return best.roles.includes(role);
}

const API_ACCESS: { prefix: string; roles: readonly StaffRole[] }[] = [
  { prefix: "/api/admin/logout", roles: ALL_ROLES },
  { prefix: "/api/admin/staff", roles: ["admin"] },
  { prefix: "/api/admin/inventory", roles: ["admin", "inventory"] },
];

export function canAccessApi(pathname: string, role: StaffRole): boolean {
  const rule = API_ACCESS.find(
    (item) => pathname === item.prefix || pathname.startsWith(`${item.prefix}/`)
  );
  if (rule) return rule.roles.includes(role);
  return role === "admin";
}
