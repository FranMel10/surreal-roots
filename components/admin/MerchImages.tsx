"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function MerchImages({
  productId,
  images,
}: {
  productId: string;
  images: { id: string; image_url: string; is_primary: boolean }[];
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    const response = await fetch(`/api/admin/merch/products/${productId}/images`, { method: "POST", body: data });
    const body = (await response.json()) as { error?: string };
    setPending(false);
    if (!response.ok) {
      setError(body.error ?? "No se pudo subir.");
      return;
    }
    event.currentTarget.reset();
    router.refresh();
  }

  async function makePrimary(imageId: string) {
    await fetch(`/api/admin/merch/products/${productId}/images`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageId }),
    });
    router.refresh();
  }

  async function remove(imageId: string) {
    await fetch(`/api/admin/merch/products/${productId}/images?imageId=${imageId}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <section className="mt-8">
      <h3 className="font-display text-xl mb-3">Fotos</h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {images.map((image) => (
          <div key={image.id} className="rounded-xl border border-[var(--border)] bg-white p-2 dark:bg-[var(--card)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image.image_url} alt="" className="aspect-[4/5] w-full object-cover" />
            <div className="mt-2 flex justify-between gap-2 text-xs">
              <button type="button" onClick={() => makePrimary(image.id)} className="text-clay">
                {image.is_primary ? "Principal" : "Hacer principal"}
              </button>
              <button type="button" onClick={() => remove(image.id)} className="text-red-700">
                Quitar
              </button>
            </div>
          </div>
        ))}
      </div>
      <form onSubmit={upload} className="mt-4 grid gap-2">
        <input name="images" type="file" accept="image/*" multiple required className="text-sm" />
        <button type="submit" disabled={pending} className="w-fit rounded-md border border-[var(--border)] px-3 py-2 text-sm">
          {pending ? "Subiendo..." : "Subir fotos"}
        </button>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
      </form>
    </section>
  );
}
