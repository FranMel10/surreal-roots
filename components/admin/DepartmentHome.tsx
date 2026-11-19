import Link from "next/link";
import { ROLE_LABEL, type StaffRole } from "@/lib/staff/access";

const CARDS: {
  href: string;
  title: string;
  text: string;
  roles: readonly StaffRole[];
}[] = [
  {
    href: "/admin/ventas",
    title: "Ventas",
    text: "Página, tienda, ventas personales y ferias. Por ahora se anotan a mano.",
    roles: ["admin", "inventory"],
  },
  {
    href: "/admin/inventario",
    title: "Inventario",
    text: "Café a granel, empaque y bolsas listas. El mes y las ferias van separados.",
    roles: ["admin", "inventory", "purchasing"],
  },
  {
    href: "/admin/produccion",
    title: "Producción",
    text: "Empacar resta granel y materiales, y suma el café listo para vender.",
    roles: ["admin", "inventory"],
  },
  {
    href: "/admin/ferias",
    title: "Ferias",
    text: "Reserva aparte. Lo usual es 50 lb de Classic y 20 lb de Pacamara, además del mes.",
    roles: ["admin", "inventory", "purchasing"],
  },
  {
    href: "/admin/compras",
    title: "Compras",
    text: "Inventario pide, Compras ordena y Finanzas aprueba. Entra al stock cuando se recibe.",
    roles: ["admin", "inventory", "purchasing", "finance"],
  },
  {
    href: "/admin/finanzas",
    title: "Finanzas",
    text: "Caja chica, presupuestos y gastos. Desde aquí no se mueve el inventario.",
    roles: ["admin", "finance"],
  },
];

export function DepartmentHome({ name, role }: { name: string; role: StaffRole }) {
  const cards = CARDS.filter((card) => card.roles.includes(role));

  return (
    <div className="px-4 py-5 sm:px-6 lg:px-8 lg:py-8 max-w-3xl">
      <h2 className="font-display text-3xl sm:text-4xl leading-none">Hola, {name}</h2>
      <p className="mt-2 text-sm text-espresso-400 dark:text-espresso-100">
        {ROLE_LABEL[role]}. Estas son tus secciones.
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="rounded-2xl border border-[var(--border)] bg-white p-4 shadow-[0_8px_24px_rgba(33,21,17,0.04)] dark:bg-[var(--card)]"
          >
            <p className="font-medium">{card.title}</p>
            <p className="mt-1 text-sm text-espresso-400 dark:text-espresso-100">{card.text}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
