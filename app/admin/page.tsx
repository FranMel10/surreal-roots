import Link from "next/link";

const LINKS = [
  { href: "/admin/productos", title: "Productos", desc: "Catálogo, precios, imágenes y disponibilidad" },
  { href: "/admin/categorias", title: "Categorías", desc: "Nombre y orden de despliegue" },
  { href: "/admin/aliados", title: "Comercios aliados", desc: "Directorio, beneficios cruzados y referidos" },
  { href: "/admin/aliados/validar", title: "Validar códigos", desc: "Café feria, recompensas y beneficios de aliados" },
  { href: "/admin/cashback-rules", title: "Cashback", desc: "Porcentaje base y promociones" },
  { href: "/admin/recompensas", title: "Recompensas", desc: "Premios canjeables con puntos" },
  { href: "/admin/pedidos", title: "Pedidos", desc: "Órdenes y estado de pago" },
  { href: "/admin/usuarios", title: "Usuarios", desc: "Clientes, saldo y puntos" },
];

export default function AdminHomePage() {
  return (
    <div className="px-6 py-12 max-w-md mx-auto grid gap-4">
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="rounded-md border border-[var(--border)] bg-[var(--card)] p-6 hover:border-clay transition-colors"
        >
          <p className="font-medium text-lg mb-1">{link.title}</p>
          <p className="text-sm text-espresso-400 dark:text-espresso-100">{link.desc}</p>
        </Link>
      ))}
    </div>
  );
}
