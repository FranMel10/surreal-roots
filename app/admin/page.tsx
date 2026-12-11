import Link from "next/link";
import { redirect } from "next/navigation";
import { DepartmentHome } from "@/components/admin/DepartmentHome";
import { getStoreDashboard } from "@/lib/admin/dashboard";
import { contactPhoneHref } from "@/lib/orders/contactPhone";
import { createServiceClient } from "@/lib/supabase/server";
import { resolveStaffSession } from "@/lib/staff/session";

export const revalidate = 0;

const STATUS_LABELS: Record<string, string> = {
  pending_payment: "Pendiente",
  paid: "Pagado",
  preparing: "En preparación",
  ready: "Listo",
  completed: "Entregado",
  cancelled: "Cancelado",
  abandoned: "Incompleto",
};

const STATUS_STYLES: Record<string, string> = {
  pending_payment: "bg-amber-100 text-amber-800",
  paid: "bg-emerald-100 text-emerald-800",
  preparing: "bg-sky-100 text-sky-800",
  ready: "bg-sky-100 text-sky-800",
  completed: "bg-violet-100 text-violet-800",
  cancelled: "bg-red-100 text-red-800",
  abandoned: "bg-espresso-50 text-espresso-400",
};

const ACTIONS = [
  { href: "/admin/merch", label: "Surreal Merch" },
  { href: "/admin/productos/nuevo", label: "Crear producto" },
  { href: "/admin/pedidos", label: "Ver pedidos" },
  { href: "/admin/aliados/validar", label: "Validar códigos" },
  { href: "/admin/recompensas/nuevo", label: "Crear recompensa" },
  { href: "/admin/cashback-rules", label: "Cashback" },
  { href: "/admin/vouchers", label: "Vouchers de descuento" },
  { href: "/admin/usuarios", label: "Usuarios" },
  { href: "/admin/equipo", label: "Equipo" },
];

const OPERATION = [
  { href: "/admin/ventas", label: "Ventas" },
  { href: "/admin/inventario", label: "Inventario" },
  { href: "/admin/ferias", label: "Ferias" },
  { href: "/admin/produccion", label: "Producción" },
  { href: "/admin/compras", label: "Compras" },
  { href: "/admin/finanzas", label: "Finanzas" },
];

function money(value: number) {
  return `$${value.toFixed(2)}`;
}

function Delta({ value }: { value: number | null }) {
  if (value == null) return null;
  const up = value >= 0;
  return (
    <p className={`text-xs font-medium ${up ? "text-emerald-700" : "text-red-700"}`}>
      {up ? "↑" : "↓"} {Math.abs(value)}% vs. ayer
    </p>
  );
}

function StatCard({
  label,
  value,
  delta,
  hint,
}: {
  label: string;
  value: string;
  delta: number | null;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-white p-4 shadow-[0_8px_24px_rgba(33,21,17,0.04)] dark:bg-[var(--card)]">
      <p className="text-sm text-espresso-400 dark:text-espresso-100">{label}</p>
      <p className="mt-2 font-display text-3xl leading-none">{value}</p>
      <div className="mt-2 min-h-4">
        <Delta value={delta} />
        {hint && !delta && <p className="text-xs text-espresso-400 dark:text-espresso-100">{hint}</p>}
      </div>
    </div>
  );
}

function formatWhen(iso: string) {
  return new Date(iso).toLocaleString("es-SV", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export default async function AdminHomePage() {
  const session = await resolveStaffSession();
  if (!session) redirect("/admin/login");
  if (session.role !== "admin") {
    return <DepartmentHome name={session.name} role={session.role} />;
  }

  const supabase = createServiceClient();
  const [{ data: inquiries }, dashboard] = await Promise.all([
    supabase
      .from("affiliate_inquiries")
      .select("id, name, email, phone, kind, message, created_at")
      .order("created_at", { ascending: false })
      .limit(8),
    getStoreDashboard(),
  ]);
  const peak = Math.max(...dashboard.hours.map((hour) => hour.total), 1);

  return (
    <div className="px-4 py-5 sm:px-6 lg:px-8 lg:py-8 max-w-6xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl sm:text-4xl leading-none">Hola, {session.name}</h2>
          <p className="mt-2 text-sm text-espresso-400 dark:text-espresso-100">
            Aquí tienes un resumen de tu tienda Surreal Roots.
          </p>
        </div>
        <p className="rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-sm dark:bg-[var(--card)]">
          Hoy · {dashboard.todayLabel}
        </p>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {OPERATION.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm font-medium shadow-[0_8px_24px_rgba(33,21,17,0.04)] dark:bg-[var(--card)]"
          >
            {item.label}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Ventas de hoy" value={money(dashboard.sales)} delta={dashboard.salesDelta} />
        <StatCard label="Pedidos hoy" value={String(dashboard.orders)} delta={dashboard.ordersDelta} />
        <StatCard label="Clientes nuevos" value={String(dashboard.newCustomers)} delta={dashboard.customersDelta} />
        <StatCard
          label="Cashback otorgado"
          value={money(dashboard.cashback)}
          delta={dashboard.cashbackDelta}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px] xl:items-start">
        <div className="grid gap-4 xl:order-2">
          <section className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-[0_8px_24px_rgba(33,21,17,0.04)] dark:bg-[var(--card)]">
            <h3 className="font-medium">Tu tienda</h3>
            <div className="mt-4 rounded-xl bg-[#F6F1EA] p-4 dark:bg-black/20">
              <p className="font-medium">Surreal Roots</p>
              <p className="mt-1 text-sm text-espresso-400 dark:text-espresso-100">
                El menú público está abierto para pedidos.
              </p>
            </div>
            <Link
              href="/"
              className="mt-4 block rounded-xl bg-espresso-900 px-4 py-3 text-center text-sm font-medium text-cream"
            >
              Ver mi tienda
            </Link>
          </section>

          <section className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-[0_8px_24px_rgba(33,21,17,0.04)] dark:bg-[var(--card)]">
            <h3 className="font-medium mb-2">Acciones rápidas</h3>
            <div className="grid">
              {ACTIONS.map((action) => (
                <Link
                  key={action.href}
                  href={action.href}
                  className="flex items-center justify-between gap-3 border-b border-[var(--border)] py-3 text-sm last:border-0"
                >
                  <span>{action.label}</span>
                  <span aria-hidden className="text-espresso-400">
                    →
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>

        <div className="grid gap-4 min-w-0 xl:order-1">
          <section className="rounded-2xl border border-[var(--border)] bg-white p-4 sm:p-5 shadow-[0_8px_24px_rgba(33,21,17,0.04)] dark:bg-[var(--card)]">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="font-display text-xl">Pedidos recientes</h3>
              <Link href="/admin/pedidos" className="text-sm text-clay shrink-0">
                Ver todos
              </Link>
            </div>

            {dashboard.recent.length === 0 ? (
              <p className="text-sm text-espresso-400 dark:text-espresso-100">Todavía no hay pedidos.</p>
            ) : (
              <>
                <div className="grid gap-3 lg:hidden">
                  {dashboard.recent.map((order) => (
                    <article key={order.id} className="rounded-xl bg-[#F6F1EA] p-3 dark:bg-black/20">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-medium truncate">{order.customer}</p>
                          {order.contactPhone ? (
                            <a href={contactPhoneHref(order.contactPhone)} className="text-sm text-clay">
                              {order.contactPhone}
                            </a>
                          ) : null}
                          <p className="text-sm text-espresso-400 dark:text-espresso-100 break-words">
                            {order.itemsLabel}
                          </p>
                        </div>
                        <p className="font-medium shrink-0">{money(order.total)}</p>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-espresso-400 dark:text-espresso-100">
                        <span
                          className={`rounded-full px-2 py-0.5 ${
                            STATUS_STYLES[order.status] ?? "bg-espresso-50 text-espresso-400"
                          }`}
                        >
                          {STATUS_LABELS[order.status] ?? order.status}
                        </span>
                        <span>{order.place ?? order.fulfillment}</span>
                        <span>{formatWhen(order.createdAt)}</span>
                      </div>
                    </article>
                  ))}
                </div>

                <div className="hidden lg:block overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-espresso-400 dark:text-espresso-100">
                        <th className="pb-3 font-medium">Cliente</th>
                        <th className="pb-3 font-medium">Productos</th>
                        <th className="pb-3 font-medium">Total</th>
                        <th className="pb-3 font-medium">Entrega</th>
                        <th className="pb-3 font-medium">Estado</th>
                        <th className="pb-3 font-medium">Hora</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboard.recent.map((order) => (
                        <tr key={order.id} className="border-t border-[var(--border)]">
                          <td className="py-3 pr-3 font-medium">
                            <div>{order.customer}</div>
                            {order.contactPhone ? (
                              <a href={contactPhoneHref(order.contactPhone)} className="text-clay font-normal">
                                {order.contactPhone}
                              </a>
                            ) : null}
                          </td>
                          <td className="py-3 pr-3 text-espresso-400 dark:text-espresso-100">{order.itemsLabel}</td>
                          <td className="py-3 pr-3 whitespace-nowrap">{money(order.total)}</td>
                          <td className="py-3 pr-3">{order.place ?? order.fulfillment}</td>
                          <td className="py-3 pr-3">
                            <span
                              className={`rounded-full px-2 py-1 text-xs whitespace-nowrap ${
                                STATUS_STYLES[order.status] ?? "bg-espresso-50 text-espresso-400"
                              }`}
                            >
                              {STATUS_LABELS[order.status] ?? order.status}
                            </span>
                          </td>
                          <td className="py-3 whitespace-nowrap text-espresso-400 dark:text-espresso-100">
                            {formatWhen(order.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>

          <div className="grid gap-4 lg:grid-cols-2">
            <section className="rounded-2xl border border-[var(--border)] bg-white p-4 sm:p-5 shadow-[0_8px_24px_rgba(33,21,17,0.04)] dark:bg-[var(--card)]">
              <div className="mb-4 flex items-end justify-between gap-3">
                <h3 className="font-medium">Ventas</h3>
                <p className="text-sm">
                  {money(dashboard.sales)} <span className="text-espresso-400 dark:text-espresso-100">hoy</span>
                </p>
              </div>
              <div className="flex h-36 items-end gap-1">
                {dashboard.hours.map((slot) => (
                  <div key={slot.hour} className="flex h-full flex-1 items-end">
                    <div
                      className="w-full rounded-t-md bg-[#C4A484]"
                      style={{ height: `${Math.max((slot.total / peak) * 100, slot.total > 0 ? 8 : 0)}%` }}
                      title={`${slot.hour}:00 · ${money(slot.total)}`}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-2 flex justify-between text-[11px] text-espresso-400 dark:text-espresso-100">
                <span>8 a. m.</span>
                <span>12 p. m.</span>
                <span>4 p. m.</span>
                <span>9 p. m.</span>
              </div>
            </section>

            <section className="rounded-2xl border border-[var(--border)] bg-white p-4 sm:p-5 shadow-[0_8px_24px_rgba(33,21,17,0.04)] dark:bg-[var(--card)]">
              <h3 className="font-medium mb-3">Productos más vendidos</h3>
              {dashboard.topProducts.length === 0 ? (
                <p className="text-sm text-espresso-400 dark:text-espresso-100">Todavía no hay ventas hoy.</p>
              ) : (
                <ol className="grid gap-3">
                  {dashboard.topProducts.map((product, index) => (
                    <li key={product.name} className="flex items-center gap-3">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#F6F1EA] text-xs font-medium dark:bg-black/20">
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{product.name}</p>
                        <p className="text-xs text-espresso-400 dark:text-espresso-100">
                          {product.quantity} {product.quantity === 1 ? "vendido" : "vendidos"}
                        </p>
                      </div>
                      <p className="text-sm shrink-0">{money(product.total)}</p>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>
        </div>
      </div>

      {(inquiries ?? []).length > 0 ? (
        <section className="mt-4 rounded-2xl border border-[var(--border)] bg-white p-4 sm:p-5 shadow-[0_8px_24px_rgba(33,21,17,0.04)] dark:bg-[var(--card)]">
          <h3 className="font-display text-xl mb-3">Quieren sumarse</h3>
          <div className="grid gap-3">
            {(inquiries ?? []).map((row) => (
              <article key={row.id} className="rounded-xl bg-[#F6F1EA] p-3 dark:bg-black/20">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-medium">{row.name}</p>
                  <p className="text-xs text-espresso-400 dark:text-espresso-100">
                    {row.kind === "local" ? "Local" : "Vendedor"} ·{" "}
                    {new Date(row.created_at).toLocaleString("es-SV", {
                      day: "numeric",
                      month: "short",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
                <p className="text-sm mt-1">
                  <a href={`mailto:${row.email}`} className="text-clay">{row.email}</a>
                  {row.phone ? (
                    <>
                      {" · "}
                      <a href={`tel:${row.phone}`} className="text-clay">{row.phone}</a>
                    </>
                  ) : null}
                </p>
                <p className="text-sm text-espresso-400 dark:text-espresso-100 mt-1 break-words">{row.message}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
