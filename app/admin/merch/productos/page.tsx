import Link from "next/link";
import { createServiceClient } from "@/lib/supabase/server";
import { money } from "@/lib/merch/format";
import { MerchAdminNav } from "@/components/admin/MerchAdminNav";

export default async function MerchProductsPage() {
  const supabase = createServiceClient();
  const { data: products } = await supabase
    .from("merch_products")
    .select("id, name, price, status, main_image, is_featured, is_limited_edition, badge")
    .order("created_at", { ascending: false });

  return (
    <div className="px-4 py-5 sm:px-6 max-w-3xl mx-auto">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-display text-3xl">Productos</h2>
        <Link href="/admin/merch/productos/nuevo" className="rounded-md bg-espresso-900 px-4 py-2 text-sm text-cream">
          Nuevo producto
        </Link>
      </div>
      <MerchAdminNav />
      <div className="grid gap-3">
        {(products ?? []).map((product) => (
          <Link
            key={product.id}
            href={`/admin/merch/productos/${product.id}`}
            className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-white p-3 dark:bg-[var(--card)]"
          >
            <div className="h-16 w-14 overflow-hidden bg-espresso-50">
              {product.main_image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={product.main_image} alt="" className="h-full w-full object-cover" />
              ) : null}
            </div>
            <div className="min-w-0">
              <p className="font-medium">{product.name}</p>
              <p className="text-sm text-espresso-400">
                {money(Number(product.price))} · {product.status}
                {product.badge ? ` · ${product.badge}` : ""}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
