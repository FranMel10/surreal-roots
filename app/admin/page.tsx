import Link from "next/link";

export default function AdminHomePage() {
  return (
    <div className="px-6 py-12 max-w-md mx-auto grid gap-4">
      <Link
        href="/admin/productos"
        className="rounded-md border border-[var(--border)] bg-[var(--card)] p-6 hover:border-clay transition-colors"
      >
        <p className="font-medium text-lg mb-1">Productos</p>
        <p className="text-sm text-espresso-400 dark:text-espresso-100">
          Catálogo, precios, imágenes y disponibilidad
        </p>
      </Link>

      <Link
        href="/admin/categorias"
        className="rounded-md border border-[var(--border)] bg-[var(--card)] p-6 hover:border-clay transition-colors"
      >
        <p className="font-medium text-lg mb-1">Categorías</p>
        <p className="text-sm text-espresso-400 dark:text-espresso-100">Nombre y orden de despliegue</p>
      </Link>

      <Link
        href="/admin/aliados"
        className="rounded-md border border-[var(--border)] bg-[var(--card)] p-6 hover:border-clay transition-colors"
      >
        <p className="font-medium text-lg mb-1">Comercios aliados</p>
        <p className="text-sm text-espresso-400 dark:text-espresso-100">
          Directorio, beneficios cruzados y referidos
        </p>
      </Link>
      <Link
        href="/admin/categorias"
        className="rounded-md border border-[var(--border)] bg-[var(--card)] p-6 hover:border-clay transition-colors"
      >
        <p className="font-medium text-lg mb-1">Categorías</p>
        <p className="text-sm text-espresso-400 dark:text-espresso-100">Cashback rules</p>
      </Link>
      <Link
        href="/admin/categorias"
        className="rounded-md border border-[var(--border)] bg-[var(--card)] p-6 hover:border-clay transition-colors"
      >
        <p className="font-medium text-lg mb-1">Categorías</p>
        <p className="text-sm text-espresso-400 dark:text-espresso-100">Recompensas</p>
      </Link>
      <Link
        href="/admin/categorias"
        className="rounded-md border border-[var(--border)] bg-[var(--card)] p-6 hover:border-clay transition-colors"
      >
        <p className="font-medium text-lg mb-1">Categorías</p>
        <p className="text-sm text-espresso-400 dark:text-espresso-100">Pedidos</p>
      </Link>
      <Link
        href="/admin/categorias"
        className="rounded-md border border-[var(--border)] bg-[var(--card)] p-6 hover:border-clay transition-colors"
      >
        <p className="font-medium text-lg mb-1">Categorías</p>
        <p className="text-sm text-espresso-400 dark:text-espresso-100">Usuarios</p>
      </Link>
    </div>
  );
}
