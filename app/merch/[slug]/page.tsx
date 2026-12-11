import { notFound } from "next/navigation";
import { loadProductBySlug } from "@/lib/merch/catalog";
import { ProductPurchase } from "@/components/merch/ProductPurchase";

export default async function MerchProductPage({ params }: { params: { slug: string } }) {
  const data = await loadProductBySlug(params.slug);
  if (!data) notFound();

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <ProductPurchase product={data.product} variants={data.variants} images={data.images} />
    </main>
  );
}
