import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { createServiceClient } from "@/lib/supabase/server";
import { ProductDetailActions } from "@/components/menu/ProductDetailActions";
import { catalogShot } from "@/lib/catalog/shots";

export default async function ProductPage({ params }: { params: { id: string } }) {
  const supabase = createServiceClient();
  const { data: product } = await supabase
    .from("products")
    .select("id, name, description, price, image_url")
    .eq("id", params.id)
    .eq("is_available", true)
    .single();

  if (!product) notFound();

  const shot = catalogShot(product.name);
  const img = shot?.src ?? product.image_url;
  const title = shot?.displayName ?? product.name;
  const description = shot?.description ?? product.description;

  return (
    <div className="px-4 sm:px-6 py-8 max-w-lg mx-auto">
      <p className="text-sm mb-6">
        <Link href="/menu" className="text-clay">
          ← Menú
        </Link>
      </p>
      <div className={`relative w-full aspect-[4/5] rounded-[24px] overflow-hidden mb-6 border border-[var(--border)] ${shot?.badge === "Saturnalia" ? "bg-[#F6F1EA]" : "bg-espresso-900"}`}>
        {img ? (
          <Image
            src={img}
            alt={title}
            fill
            sizes="(max-width: 512px) 100vw, 512px"
            className={shot?.badge === "Saturnalia" ? "object-contain" : "object-cover"}
          />
        ) : null}
      </div>

      {shot?.badge || shot?.limited ? (
        <p className="text-clay text-xs uppercase tracking-[0.18em] mb-2">
          {shot.badge ?? "Edición limitada"}
        </p>
      ) : null}
      <h1 className="font-display text-3xl mb-3">{title}</h1>
      {description ? (
        <p className="text-[15px] leading-relaxed text-[var(--fg)]/80 mb-6 whitespace-pre-line">{description}</p>
      ) : null}

      <ProductDetailActions
        product={{ ...product, name: title, image_url: img }}
      />
    </div>
  );
}
