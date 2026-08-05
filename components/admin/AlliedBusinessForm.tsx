"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type AlliedBusiness = {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  logo_url: string | null;
  address: string | null;
  contact_phone: string | null;
  contact_whatsapp: string | null;
  instagram_url: string | null;
  referral_code: string | null;
  is_active: boolean;
  sort_order: number;
};

const INPUT_CLASS =
  "w-full rounded-sm border border-[var(--border)] bg-[var(--card)] px-4 py-2 outline-none focus:border-clay";

export function AlliedBusinessForm({ business }: { business?: AlliedBusiness }) {
  const router = useRouter();
  const isEditing = !!business;

  const [name, setName] = useState(business?.name ?? "");
  const [category, setCategory] = useState(business?.category ?? "");
  const [description, setDescription] = useState(business?.description ?? "");
  const [address, setAddress] = useState(business?.address ?? "");
  const [contactPhone, setContactPhone] = useState(business?.contact_phone ?? "");
  const [contactWhatsapp, setContactWhatsapp] = useState(business?.contact_whatsapp ?? "");
  const [instagramUrl, setInstagramUrl] = useState(business?.instagram_url ?? "");
  const [referralCode, setReferralCode] = useState(business?.referral_code ?? "");
  const [sortOrder, setSortOrder] = useState(String(business?.sort_order ?? 0));
  const [isActive, setIsActive] = useState(business?.is_active ?? true);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(business?.logo_url ?? null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setLogoFile(file);
    if (file) setPreviewUrl(URL.createObjectURL(file));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("El nombre es obligatorio.");
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.set("name", name.trim());
    formData.set("category", category.trim());
    formData.set("description", description.trim());
    formData.set("address", address.trim());
    formData.set("contactPhone", contactPhone.trim());
    formData.set("contactWhatsapp", contactWhatsapp.trim());
    formData.set("instagramUrl", instagramUrl.trim());
    formData.set("referralCode", referralCode.trim());
    formData.set("sortOrder", sortOrder || "0");
    formData.set("isActive", String(isActive));
    if (logoFile) formData.set("logo", logoFile);

    const res = await fetch(
      isEditing ? `/api/admin/allied-businesses/${business!.id}` : "/api/admin/allied-businesses",
      { method: isEditing ? "PATCH" : "POST", body: formData }
    );

    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "No se pudo guardar el negocio");
      return;
    }

    // Recién creado se va a su ficha, donde se le cargan los beneficios —
    // que es lo que hace falta hacer inmediatamente después.
    router.push(isEditing ? "/admin/aliados" : `/admin/aliados/${data.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-lg grid gap-4">
      <div className="w-32 h-32 rounded-md bg-espresso-50 dark:bg-espresso-700 overflow-hidden">
        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-espresso-400 dark:text-espresso-100">
            Sin logo
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm mb-1">Logo o foto</label>
        <input type="file" accept="image/*" onChange={handleFileChange} className="text-sm" />
      </div>

      <div>
        <label className="block text-sm mb-1">Nombre</label>
        <input value={name} onChange={(e) => setName(e.target.value)} className={INPUT_CLASS} />
      </div>

      <div>
        <label className="block text-sm mb-1">Categoría</label>
        <input
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Pastelería, barbería, gimnasio..."
          className={INPUT_CLASS}
        />
      </div>

      <div>
        <label className="block text-sm mb-1">Descripción</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className={INPUT_CLASS}
        />
      </div>

      <div>
        <label className="block text-sm mb-1">Dirección o ubicación</label>
        <input value={address} onChange={(e) => setAddress(e.target.value)} className={INPUT_CLASS} />
      </div>

      <div>
        <label className="block text-sm mb-1">Teléfono</label>
        <input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} className={INPUT_CLASS} />
      </div>

      <div>
        <label className="block text-sm mb-1">WhatsApp</label>
        <input
          value={contactWhatsapp}
          onChange={(e) => setContactWhatsapp(e.target.value)}
          placeholder="50312345678"
          className={INPUT_CLASS}
        />
        <p className="text-xs text-espresso-400 dark:text-espresso-100 mt-1">
          Con código de país, sin + ni espacios. Se convierte en un link wa.me en la ficha pública.
        </p>
      </div>

      <div>
        <label className="block text-sm mb-1">Instagram</label>
        <input
          value={instagramUrl}
          onChange={(e) => setInstagramUrl(e.target.value)}
          placeholder="https://instagram.com/negocio"
          className={INPUT_CLASS}
        />
      </div>

      <div>
        <label className="block text-sm mb-1">Código de referido</label>
        <input
          value={referralCode}
          onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
          placeholder="FERNANDOS"
          className={INPUT_CLASS}
        />
        <p className="text-xs text-espresso-400 dark:text-espresso-100 mt-1">
          El negocio comparte /aliados/ref/CODIGO para mandarnos clientes. Si lo dejás vacío se genera
          uno del nombre.
        </p>
      </div>

      <div>
        <label className="block text-sm mb-1">Orden de despliegue</label>
        <input
          type="number"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          className="w-24 rounded-sm border border-[var(--border)] bg-[var(--card)] px-4 py-2 outline-none focus:border-clay"
        />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
        Activo (visible en /aliados)
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-6 py-3 font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        {loading ? "Guardando..." : isEditing ? "Guardar cambios" : "Crear negocio"}
      </button>
    </form>
  );
}
