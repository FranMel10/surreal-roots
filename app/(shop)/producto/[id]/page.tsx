import { notFound } from "next/navigation";
import Link from "next/link";
import { createServiceClient } from "@/lib/supabase/server";
import { ProductDetailActions } from "@/components/menu/ProductDetailActions";

export default async function ProductPage({ params }: { params: { id: string } }) {
  const supabase = createServiceClient();
  const { data: product } = await supabase
    .from("products")
    .select("id, name, description, price, image_url")
    .eq("id", params.id)
    .eq("is_available", true)
    .single();

  if (!product) notFound();

  return (
    <div className="px-6 py-8 max-w-md mx-auto">
      <p className="text-sm mb-6">
        <Link href="/menu" className="text-clay">
          ← Menú
        </Link>
      </p>
      <div className="w-full aspect-square rounded-md bg-espresso-50 dark:bg-espresso-700 overflow-hidden mb-6">
        {product.image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
        )}
      </div>

      <h1 className="font-display text-2xl mb-2">{product.name}</h1>
      {product.description && (
        <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-6">{product.description}</p>
      )}

      <ProductDetailActions product={product} />
    </div>
  );
}
