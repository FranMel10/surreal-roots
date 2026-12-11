"use client";

import { useMemo, useState } from "react";
import type { MerchImage as GalleryImage, MerchProduct, MerchVariant } from "@/lib/merch/catalog";
import { unitPrice } from "@/lib/merch/catalog";
import { money, variantLabel } from "@/lib/merch/format";
import { useMerchCart } from "@/lib/merch/cart";
import { isStudioSheet, MerchImage } from "@/components/merch/MerchImage";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { merchCopy } from "@/lib/i18n/merch";
import { phraseLabel, productDescription, tokenLabel } from "@/lib/i18n/labels";

export function ProductPurchase({
  product,
  variants,
  images,
}: {
  product: MerchProduct;
  variants: MerchVariant[];
  images: GalleryImage[];
}) {
  const { addItem } = useMerchCart();
  const locale = useLocale();
  const copy = merchCopy(locale);
  const description = productDescription(locale, product.slug, product.description);
  const gallery = images.length > 0 ? images : product.main_image ? [{ id: "main", image_url: product.main_image, alt_text: product.name, display_order: 0, is_primary: true }] : [];
  const [imageId, setImageId] = useState(gallery[0]?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [selection, setSelection] = useState<Record<string, string>>(() => {
    const first = variants.find((variant) => variant.stock_quantity > 0) ?? variants[0];
    return first?.options ?? {};
  });

  const activeImage = gallery.find((image) => image.id === imageId) ?? gallery[0];
  const definitions = product.option_definitions ?? [];

  const variant = useMemo(() => {
    if (!product.has_variants) return null;
    return (
      variants.find((item) => definitions.every((option) => item.options[option.name] === selection[option.name])) ?? null
    );
  }, [definitions, product.has_variants, selection, variants]);

  const price = unitPrice(product.price, variant);
  const stock = product.has_variants ? variant?.stock_quantity ?? 0 : product.stock_quantity;
  const canAdd = stock > 0 && quantity > 0 && quantity <= stock && (!product.has_variants || Boolean(variant));

  function add() {
    if (!canAdd) return;
    addItem(
      {
        productId: product.id,
        variantId: variant?.id ?? null,
        name: product.name,
        variantLabel: variant ? variantLabel(variant.options) : "",
        price,
        imageUrl: product.main_image,
      },
      quantity
    );
    setAdded(true);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-12">
      <div>
        <div className={`relative aspect-square ${activeImage && isStudioSheet(activeImage.image_url) ? "bg-[#F4F1EA]" : "bg-[#171717]"}`}>
          {activeImage ? (
            <MerchImage
              src={activeImage.image_url}
              alt={activeImage.alt_text || product.name}
              fit={isStudioSheet(activeImage.image_url) ? "contain" : "cover"}
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
            />
          ) : null}
        </div>
        {gallery.length > 1 ? (
          <div className="mt-3 flex gap-2">
            {gallery.map((image) => (
              <button
                key={image.id}
                type="button"
                onClick={() => setImageId(image.id)}
                className={`relative h-16 w-16 ${isStudioSheet(image.image_url) ? "bg-[#F4F1EA]" : "bg-[#171717]"} ${image.id === activeImage?.id ? "outline outline-2 outline-[#002D96]" : ""}`}
                aria-label={copy.viewPhoto}
              >
                <MerchImage src={image.image_url} alt="" fit={isStudioSheet(image.image_url) ? "contain" : "cover"} sizes="64px" />
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="lg:pt-4">
        {product.badge ? (
          <p className="mb-3 inline-block bg-[#FFDE59] px-2 py-1 text-[10px] font-medium uppercase tracking-[0.18em]">
            {tokenLabel(locale, product.badge)}
          </p>
        ) : null}
        <h1 className="font-merch text-4xl leading-none sm:text-6xl">{product.name}</h1>
        <p className="mt-4 text-lg">{money(price)}</p>
        {product.compare_at_price && product.compare_at_price > price ? (
          <p className="text-sm text-[#171717]/50 line-through">{money(product.compare_at_price)}</p>
        ) : null}
        {description ? <p className="mt-5 max-w-md text-sm leading-6 text-[#171717]/80">{description}</p> : null}

        {product.has_variants
          ? definitions.map((option) => (
              <fieldset key={option.name} className="mt-6">
                <legend className="text-[10px] uppercase tracking-[0.2em]">{tokenLabel(locale, option.name)}</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {option.values.map((value) => {
                    const selected = selection[option.name] === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => {
                          setSelection((current) => ({ ...current, [option.name]: value }));
                          setAdded(false);
                        }}
                        className={`border px-3 py-2 text-xs uppercase tracking-[0.14em] ${
                          selected ? "border-[#171717] bg-[#171717] text-white" : "border-[#171717]/25"
                        }`}
                      >
                        {tokenLabel(locale, value)}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))
          : null}

        <p className="mt-6 text-sm">{stock > 0 ? `${stock} ${copy.inStock}` : copy.soldOut}</p>
        {variant?.sku || product.sku ? (
          <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-[#171717]/50">
            SKU {variant?.sku || product.sku}
          </p>
        ) : null}

        <div className="mt-6 flex items-center gap-3">
          <label className="text-[10px] uppercase tracking-[0.16em]" htmlFor="qty">
            {copy.quantity}
          </label>
          <input
            id="qty"
            type="number"
            min={1}
            max={Math.max(1, Math.min(10, stock))}
            value={quantity}
            onChange={(event) => setQuantity(Number(event.target.value) || 1)}
            className="w-16 border border-[#171717]/20 bg-white px-2 py-2 text-sm"
          />
        </div>

        <button
          type="button"
          disabled={!canAdd}
          onClick={add}
          className="mt-6 w-full bg-[#002D96] px-6 py-4 text-xs uppercase tracking-[0.22em] text-white disabled:bg-[#171717]/30 sm:w-auto"
        >
          {added ? copy.inBag : copy.addToBag}
        </button>
      </div>
    </div>
  );
}
