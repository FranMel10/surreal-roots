"use client";

import { useState } from "react";
import Link from "next/link";
import { DEPARTMENTS } from "@/lib/merch/departments";
import { money } from "@/lib/merch/format";
import { useMerchCart } from "@/lib/merch/cart";

export function CheckoutForm({
  shippingCost,
  customerName,
  signedIn,
}: {
  shippingCost: number;
  customerName: string;
  signedIn: boolean;
}) {
  const { items, subtotal } = useMerchCart();
  const [name, setName] = useState(customerName);
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [municipality, setMunicipality] = useState("");
  const [department, setDepartment] = useState("San Salvador");
  const [notes, setNotes] = useState("");
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  if (!signedIn) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <h1 className="font-merch text-4xl">Entrá para pagar</h1>
        <p className="mt-3 text-sm">El merch usa la misma cuenta de Surreal Roots.</p>
        <Link
          href="/sign-in?redirect_url=/merch/checkout"
          className="mt-6 inline-block bg-[#002D96] px-6 py-3 text-xs uppercase tracking-[0.2em] text-white"
        >
          Entrar
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <h1 className="font-merch text-4xl">No hay piezas en la bolsa</h1>
        <Link href="/merch" className="mt-6 inline-block text-sm uppercase tracking-[0.16em] text-[#002D96]">
          Volver a la tienda
        </Link>
      </div>
    );
  }

  async function pay(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const response = await fetch("/api/merch/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((item) => ({
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
        })),
        contactPhone: phone,
        shipping: { name, line1, municipality, department, notes },
        acceptTerms: terms,
      }),
    });
    const body = (await response.json()) as { error?: string; urlEnlace?: string };
    if (!response.ok || !body.urlEnlace) {
      setError(body.error ?? "No se pudo abrir el pago.");
      setPending(false);
      return;
    }
    window.location.href = body.urlEnlace;
  }

  const total = subtotal + shippingCost;

  return (
    <form onSubmit={pay} className="mx-auto grid max-w-5xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <div>
        <h1 className="font-merch text-4xl sm:text-5xl">Checkout</h1>
        <p className="mt-2 text-sm text-[#171717]/70">Envío dentro de El Salvador. El pago lo procesa Wompi.</p>
        <div className="mt-6 grid gap-4">
          <Field label="Nombre" value={name} onChange={setName} />
          <Field label="Teléfono" value={phone} onChange={setPhone} placeholder="7777 7777" />
          <Field label="Dirección" value={line1} onChange={setLine1} />
          <Field label="Municipio" value={municipality} onChange={setMunicipality} />
          <label className="grid gap-1 text-sm">
            <span className="text-[10px] uppercase tracking-[0.16em]">Departamento</span>
            <select
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
              className="border border-[#171717]/20 bg-white px-3 py-2"
            >
              {DEPARTMENTS.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <Field label="Notas" value={notes} onChange={setNotes} />
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" checked={terms} onChange={(event) => setTerms(event.target.checked)} className="mt-1" />
            <span>
              Acepto los{" "}
              <Link href="/terminos" className="underline">
                términos
              </Link>{" "}
              y la{" "}
              <Link href="/privacidad" className="underline">
                privacidad
              </Link>
              .
            </span>
          </label>
        </div>
        {error ? <p className="mt-4 text-sm text-[#F16B35]">{error}</p> : null}
      </div>
      <aside className="h-fit border border-[#171717]/10 bg-white p-4">
        <ul className="grid gap-2 text-sm">
          {items.map((item) => (
            <li key={`${item.productId}:${item.variantId ?? ""}`} className="flex justify-between gap-3">
              <span>
                {item.quantity}× {item.name}
                {item.variantLabel ? ` (${item.variantLabel})` : ""}
              </span>
              <span>{money(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 grid gap-1 border-t border-[#171717]/10 pt-3 text-sm">
          <Row label="Subtotal" value={money(subtotal)} />
          <Row label="Envío" value={money(shippingCost)} />
          <Row label="Total" value={money(total)} />
        </div>
        <p className="mt-3 text-xs text-[#171717]/60">Wompi confirma el pago. Esta pantalla no marca el pedido como pagado.</p>
        <button
          type="submit"
          disabled={pending || !terms}
          className="mt-4 w-full bg-[#002D96] px-4 py-3 text-xs uppercase tracking-[0.2em] text-white disabled:opacity-50"
        >
          {pending ? "Abriendo pago..." : "Pagar con Wompi"}
        </button>
      </aside>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="grid gap-1 text-sm">
      <span className="text-[10px] uppercase tracking-[0.16em]">{label}</span>
      <input
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="border border-[#171717]/20 bg-white px-3 py-2"
      />
    </label>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
