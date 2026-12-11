"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { slugify } from "@/lib/merch/format";

type OptionDraft = { name: string; values: string };
type VariantDraft = {
  id?: string;
  sku: string;
  options: Record<string, string>;
  priceOverride: string;
  stockQuantity: string;
  isActive: boolean;
};

export type MerchFormValue = {
  name: string;
  slug: string;
  description: string;
  price: string;
  compareAtPrice: string;
  categoryId: string;
  status: "draft" | "active" | "archived";
  isFeatured: boolean;
  isLimitedEdition: boolean;
  badge: string;
  sku: string;
  hasVariants: boolean;
  stockQuantity: string;
  optionDefinitions: OptionDraft[];
  variants: VariantDraft[];
};

const field = "w-full rounded-md border border-[var(--border)] bg-white px-3 py-2 text-sm dark:bg-[var(--card)]";

export function MerchProductForm({
  initial,
  categories,
  productId,
}: {
  initial: MerchFormValue;
  categories: { id: string; name: string }[];
  productId?: string;
}) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(Boolean(productId));
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const preview = useMemo(() => buildVariants(form.optionDefinitions, form.variants), [form.optionDefinitions, form.variants]);

  function set<K extends keyof MerchFormValue>(key: K, value: MerchFormValue[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const variants = form.hasVariants ? preview : [];
    const response = await fetch(productId ? `/api/admin/merch/products/${productId}` : "/api/admin/merch/products", {
      method: productId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        slug: form.slug,
        description: form.description || null,
        price: Number(form.price),
        compareAtPrice: form.compareAtPrice === "" ? null : Number(form.compareAtPrice),
        categoryId: form.categoryId || null,
        status: form.status,
        isFeatured: form.isFeatured,
        isLimitedEdition: form.isLimitedEdition,
        badge: form.badge || null,
        sku: form.sku || null,
        hasVariants: form.hasVariants,
        stockQuantity: Number(form.stockQuantity || 0),
        optionDefinitions: form.hasVariants
          ? form.optionDefinitions
              .map((option) => ({
                name: option.name.trim(),
                values: option.values.split(",").map((value) => value.trim()).filter(Boolean),
              }))
              .filter((option) => option.name && option.values.length > 0)
          : [],
        variants: variants.map((variant) => ({
          id: variant.id,
          sku: variant.sku || null,
          options: variant.options,
          priceOverride: variant.priceOverride === "" ? null : Number(variant.priceOverride),
          stockQuantity: Number(variant.stockQuantity || 0),
          isActive: variant.isActive,
        })),
      }),
    });
    const body = (await response.json()) as { id?: string; error?: string };
    setPending(false);
    if (!response.ok || !body.id) {
      setError(body.error ?? "No se pudo guardar.");
      return;
    }
    router.push(`/admin/merch/productos/${body.id}`);
    router.refresh();
  }

  async function remove() {
    if (!productId || !confirm("¿Archivar o borrar este producto?")) return;
    const response = await fetch(`/api/admin/merch/products/${productId}`, { method: "DELETE" });
    if (response.ok) router.push("/admin/merch/productos");
  }

  return (
    <form onSubmit={save} className="grid gap-4">
      <label className="grid gap-1 text-sm">
        Nombre
        <input
          className={field}
          value={form.name}
          onChange={(event) => {
            const name = event.target.value;
            setForm((current) => ({ ...current, name, slug: slugTouched ? current.slug : slugify(name) }));
          }}
          required
        />
      </label>
      <label className="grid gap-1 text-sm">
        Slug
        <input
          className={field}
          value={form.slug}
          onChange={(event) => {
            setSlugTouched(true);
            set("slug", slugify(event.target.value));
          }}
          required
        />
      </label>
      <label className="grid gap-1 text-sm">
        Descripción
        <textarea className={field} rows={4} value={form.description} onChange={(event) => set("description", event.target.value)} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">
          Precio
          <input className={field} type="number" min="0" step="0.01" value={form.price} onChange={(event) => set("price", event.target.value)} required />
        </label>
        <label className="grid gap-1 text-sm">
          Precio de comparación
          <input className={field} type="number" min="0" step="0.01" value={form.compareAtPrice} onChange={(event) => set("compareAtPrice", event.target.value)} />
        </label>
      </div>
      <label className="grid gap-1 text-sm">
        Categoría
        <select className={field} value={form.categoryId} onChange={(event) => set("categoryId", event.target.value)}>
          <option value="">Sin categoría</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">
          Estado
          <select className={field} value={form.status} onChange={(event) => set("status", event.target.value as MerchFormValue["status"])}>
            <option value="draft">Borrador</option>
            <option value="active">Activo</option>
            <option value="archived">Archivado</option>
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          SKU
          <input className={field} value={form.sku} onChange={(event) => set("sku", event.target.value)} />
        </label>
      </div>
      <label className="grid gap-1 text-sm">
        Badge
        <input className={field} value={form.badge} onChange={(event) => set("badge", event.target.value)} placeholder="NEW DROP" />
      </label>
      <div className="flex flex-wrap gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.isFeatured} onChange={(event) => set("isFeatured", event.target.checked)} />
          Destacado
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.isLimitedEdition} onChange={(event) => set("isLimitedEdition", event.target.checked)} />
          Edición limitada
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.hasVariants} onChange={(event) => set("hasVariants", event.target.checked)} />
          Tiene variantes
        </label>
      </div>
      {form.hasVariants ? (
        <div className="grid gap-3 rounded-2xl border border-[var(--border)] p-4">
          <p className="text-sm font-medium">Opciones</p>
          {form.optionDefinitions.map((option, index) => (
            <div key={index} className="grid gap-2 sm:grid-cols-2">
              <input
                className={field}
                placeholder="Nombre, ej. Fit"
                value={option.name}
                onChange={(event) => {
                  const next = [...form.optionDefinitions];
                  next[index] = { ...option, name: event.target.value };
                  set("optionDefinitions", next);
                }}
              />
              <input
                className={field}
                placeholder="Valores separados por coma"
                value={option.values}
                onChange={(event) => {
                  const next = [...form.optionDefinitions];
                  next[index] = { ...option, values: event.target.value };
                  set("optionDefinitions", next);
                }}
              />
            </div>
          ))}
          <button
            type="button"
            className="w-fit text-sm text-clay"
            onClick={() => set("optionDefinitions", [...form.optionDefinitions, { name: "", values: "" }])}
          >
            Agregar opción
          </button>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs uppercase tracking-wide text-espresso-400">
                  <th className="py-2 pr-3">Variante</th>
                  <th className="py-2 pr-3">SKU</th>
                  <th className="py-2 pr-3">Precio</th>
                  <th className="py-2 pr-3">Stock</th>
                  <th className="py-2">Activa</th>
                </tr>
              </thead>
              <tbody>
                {preview.map((variant, index) => (
                  <tr key={JSON.stringify(variant.options)} className="border-t border-[var(--border)]">
                    <td className="py-2 pr-3">{Object.values(variant.options).join(" · ")}</td>
                    <td className="py-2 pr-3">
                      <input className={field} value={variant.sku} onChange={(event) => updateVariant(index, { sku: event.target.value })} />
                    </td>
                    <td className="py-2 pr-3">
                      <input className={field} value={variant.priceOverride} onChange={(event) => updateVariant(index, { priceOverride: event.target.value })} />
                    </td>
                    <td className="py-2 pr-3">
                      <input className={field} type="number" min="0" value={variant.stockQuantity} onChange={(event) => updateVariant(index, { stockQuantity: event.target.value })} />
                    </td>
                    <td className="py-2">
                      <input type="checkbox" checked={variant.isActive} onChange={(event) => updateVariant(index, { isActive: event.target.checked })} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <label className="grid gap-1 text-sm">
          Existencia
          <input className={field} type="number" min="0" value={form.stockQuantity} onChange={(event) => set("stockQuantity", event.target.value)} />
        </label>
      )}
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={pending} className="rounded-md bg-espresso-900 px-4 py-2 text-sm text-cream disabled:opacity-50">
          {pending ? "Guardando..." : "Guardar"}
        </button>
        {productId ? (
          <button type="button" onClick={remove} className="text-sm text-red-700">
            Archivar o borrar
          </button>
        ) : null}
      </div>
    </form>
  );

  function updateVariant(index: number, patch: Partial<VariantDraft>) {
    const next = preview.map((variant, itemIndex) => (itemIndex === index ? { ...variant, ...patch } : variant));
    set("variants", next);
  }
}

function buildVariants(definitions: OptionDraft[], current: VariantDraft[]) {
  const parsed = definitions
    .map((option) => ({
      name: option.name.trim(),
      values: option.values.split(",").map((value) => value.trim()).filter(Boolean),
    }))
    .filter((option) => option.name && option.values.length > 0);

  if (parsed.length === 0) return current;

  const combos = parsed.reduce<Record<string, string>[]>((rows, option) => {
    if (rows.length === 0) return option.values.map((value) => ({ [option.name]: value }));
    return rows.flatMap((row) => option.values.map((value) => ({ ...row, [option.name]: value })));
  }, []);

  return combos.map((options) => {
    const existing = current.find((variant) => sameOptions(variant.options, options));
    return (
      existing ?? {
        sku: "",
        options,
        priceOverride: "",
        stockQuantity: "0",
        isActive: true,
      }
    );
  });
}

function sameOptions(left: Record<string, string>, right: Record<string, string>) {
  const keys = Array.from(new Set([...Object.keys(left), ...Object.keys(right)]));
  for (const key of keys) {
    if (left[key] !== right[key]) return false;
  }
  return true;
}
