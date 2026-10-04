import Link from "next/link";
import { createServiceClient } from "@/lib/supabase/server";

export default async function AdminProductosPage() {
  const supabase = createServiceClient();

  const [{ data: categories }, { data: products }] = await Promise.all([
    supabase.from("categories").select("id, name").order("sort_order"),
    supabase
      .from("products")
      .select("id, category_id, name, price, image_url, is_available")
      .order("sort_order"),
  ]);

  return (
    <div className="px-4 py-5 sm:px-6 sm:py-8 max-w-3xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h2 className="font-display text-2xl">Productos</h2>
        <Link
          href="/admin/productos/nuevo"
          className="rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-4 py-2 text-sm font-medium hover:opacity-90 transition-opacity"
        >
          Nuevo producto
        </Link>
      </div>

      <div className="grid gap-10">
        {(categories ?? []).map((category) => {
          const categoryProducts = (products ?? []).filter((p) => p.category_id === category.id);
          if (categoryProducts.length === 0) return null;

          return (
            <section key={category.id}>
              <h3 className="font-display text-lg mb-3">{category.name}</h3>
              <div className="grid gap-3">
                {categoryProducts.map((product) => (
                  <div
                    key={product.id}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 flex flex-wrap items-center gap-3"
                  >
                    <div className="w-16 h-16 rounded-sm bg-espresso-50 dark:bg-espresso-700 overflow-hidden shrink-0">
                      {product.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-espresso-400 dark:text-espresso-100">
                          Sin foto
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-[8rem]">
                      <p className="font-medium">{product.name}</p>
                      <p className="text-sm text-espresso-400 dark:text-espresso-100">${product.price.toFixed(2)}</p>
                    </div>

                    <div className="flex items-center gap-2 ml-auto">
                      <span
                        className={`text-xs px-2 py-1 rounded-full whitespace-nowrap ${
                          product.is_available
                            ? "bg-green-100 text-green-800"
                            : "bg-espresso-50 text-espresso-400"
                        }`}
                      >
                        {product.is_available ? "Activo" : "Inactivo"}
                      </span>

                      <Link
                        href={`/admin/productos/${product.id}`}
                        className="text-sm rounded-full border border-[var(--border)] px-3 py-1.5 hover:border-clay transition-colors"
                      >
                        Editar
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}

        {(products ?? []).filter((p) => !p.category_id).length > 0 && (
          <section>
            <h3 className="font-display text-lg mb-3">Sin categoría</h3>
            <div className="grid gap-3">
              {(products ?? [])
                .filter((p) => !p.category_id)
                .map((product) => (
                  <div
                    key={product.id}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 flex flex-wrap items-center gap-3"
                  >
                    <div className="flex-1 min-w-[8rem]">
                      <p className="font-medium">{product.name}</p>
                      <p className="text-sm text-espresso-400 dark:text-espresso-100">${product.price.toFixed(2)}</p>
                    </div>
                    <Link
                      href={`/admin/productos/${product.id}`}
                      className="text-sm rounded-full border border-[var(--border)] px-3 py-1.5 hover:border-clay transition-colors ml-auto"
                    >
                      Editar
                    </Link>
                  </div>
                ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
