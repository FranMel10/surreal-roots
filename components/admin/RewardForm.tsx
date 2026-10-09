"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Reward = {
  id: string;
  title: string;
  description: string | null;
  points_cost: number;
  sort_order: number | null;
  is_active: boolean;
  image_url: string | null;
  promo_image_url: string | null;
  promo_url: string | null;
  promo_label: string | null;
};

function Preview({ url, empty }: { url: string | null; empty: string }) {
  return (
    <div className="w-32 h-32 rounded-md bg-espresso-50 dark:bg-espresso-700 overflow-hidden">
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-xs text-espresso-400 dark:text-espresso-100 px-2 text-center">
          {empty}
        </div>
      )}
    </div>
  );
}

export function RewardForm({ reward }: { reward?: Reward }) {
  const router = useRouter();
  const isEditing = !!reward;

  const [title, setTitle] = useState(reward?.title ?? "");
  const [description, setDescription] = useState(reward?.description ?? "");
  const [pointsCost, setPointsCost] = useState(
    reward?.points_cost != null ? String(reward.points_cost) : ""
  );
  const [sortOrder, setSortOrder] = useState(
    reward?.sort_order != null ? String(reward.sort_order) : "0"
  );
  const [isActive, setIsActive] = useState(reward?.is_active ?? true);
  const [promoUrl, setPromoUrl] = useState(reward?.promo_url ?? "");
  const [promoLabel, setPromoLabel] = useState(reward?.promo_label ?? "");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [promoImageFile, setPromoImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(reward?.image_url ?? null);
  const [promoPreviewUrl, setPromoPreviewUrl] = useState<string | null>(
    reward?.promo_image_url ?? null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleThumbChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setImageFile(file);
    if (file) setPreviewUrl(URL.createObjectURL(file));
  }

  function handlePromoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setPromoImageFile(file);
    if (file) setPromoPreviewUrl(URL.createObjectURL(file));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!title.trim() || !pointsCost) {
      setError("Título y costo en puntos son obligatorios.");
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.set("title", title.trim());
    formData.set("description", description.trim());
    formData.set("pointsCost", pointsCost);
    formData.set("sortOrder", sortOrder);
    formData.set("isActive", String(isActive));
    formData.set("promoUrl", promoUrl.trim());
    formData.set("promoLabel", promoLabel.trim());
    if (imageFile) formData.set("image", imageFile);
    if (promoImageFile) formData.set("promoImage", promoImageFile);

    const res = await fetch(isEditing ? `/api/admin/rewards/${reward!.id}` : "/api/admin/rewards", {
      method: isEditing ? "PATCH" : "POST",
      body: formData,
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "No se pudo guardar la recompensa");
      return;
    }

    router.push("/admin/recompensas");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Preview url={previewUrl} empty="Miniatura" />
          <label className="block text-sm mt-2 mb-1">Foto cuadrada (lista)</label>
          <input type="file" accept="image/*" onChange={handleThumbChange} className="text-sm" />
        </div>
        <div>
          <Preview url={promoPreviewUrl} empty="Publicidad" />
          <label className="block text-sm mt-2 mb-1">Foto al abrir el premio</label>
          <input type="file" accept="image/*" onChange={handlePromoChange} className="text-sm" />
        </div>
      </div>
      <p className="text-xs text-espresso-400 dark:text-espresso-100">
        La cuadrada se ve en el portal. La otra es el anuncio al tocar el premio. Si no subís, queda la taza.
      </p>

      <div>
        <label className="block text-sm mb-1">Enlace del anuncio</label>
        <input
          value={promoUrl}
          onChange={(e) => setPromoUrl(e.target.value)}
          placeholder="/menu o https://www.instagram.com/..."
          className="w-full rounded-sm border border-[var(--border)] bg-[var(--card)] px-4 py-2 outline-none focus:border-clay"
        />
      </div>

      <div>
        <label className="block text-sm mb-1">Texto del botón (opcional)</label>
        <input
          value={promoLabel}
          onChange={(e) => setPromoLabel(e.target.value)}
          placeholder="Ver en el menú"
          className="w-full rounded-sm border border-[var(--border)] bg-[var(--card)] px-4 py-2 outline-none focus:border-clay"
        />
      </div>

      <div>
        <label className="block text-sm mb-1">Título</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-sm border border-[var(--border)] bg-[var(--card)] px-4 py-2 outline-none focus:border-clay"
        />
      </div>

      <div>
        <label className="block text-sm mb-1">Descripción</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full rounded-sm border border-[var(--border)] bg-[var(--card)] px-4 py-2 outline-none focus:border-clay"
        />
      </div>

      <div>
        <label className="block text-sm mb-1">Costo en puntos</label>
        <input
          type="number"
          step="1"
          min="0"
          value={pointsCost}
          onChange={(e) => setPointsCost(e.target.value)}
          className="w-full rounded-sm border border-[var(--border)] bg-[var(--card)] px-4 py-2 outline-none focus:border-clay"
        />
      </div>

      <div>
        <label className="block text-sm mb-1">Orden (menor = primero)</label>
        <input
          type="number"
          step="1"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          className="w-full rounded-sm border border-[var(--border)] bg-[var(--card)] px-4 py-2 outline-none focus:border-clay"
        />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
        Activa (visible para canjear)
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-6 py-3 font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        {loading ? "Guardando..." : isEditing ? "Guardar cambios" : "Crear recompensa"}
      </button>
    </form>
  );
}
