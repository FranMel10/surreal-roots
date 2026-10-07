"use client";

import { useState } from "react";

const KINDS = [
  { id: "local", label: "Tengo un local" },
  { id: "vendedor", label: "Quiero vender como asociado" },
] as const;

export function AffiliateInquiryForm() {
  const [kind, setKind] = useState<(typeof KINDS)[number]["id"]>("local");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);
    const res = await fetch("/api/afiliate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, name, email, phone, message, company }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "No se pudo enviar. Probá de nuevo.");
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <p className="text-sm">
        Listo. Recibimos tu mensaje. Francisco te escribe a {email || "tu correo"}.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <div className="grid gap-2">
        <span className="text-sm">Quiero</span>
        <div className="grid sm:grid-cols-2 gap-2">
          {KINDS.map((option) => (
            <label
              key={option.id}
              className={`rounded-2xl border px-4 py-3 text-sm cursor-pointer ${
                kind === option.id ? "border-[#C5A572] bg-[#C5A572]/10" : "border-[var(--border)]"
              }`}
            >
              <input
                type="radio"
                name="kind"
                value={option.id}
                checked={kind === option.id}
                onChange={() => setKind(option.id)}
                className="mr-2"
              />
              {option.label}
            </label>
          ))}
        </div>
      </div>

      <label className="grid gap-2 text-sm">
        Nombre
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-sm border border-[var(--border)] bg-[var(--bg)] px-4 py-3 outline-none focus:border-clay"
        />
      </label>
      <label className="grid gap-2 text-sm">
        Correo
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-sm border border-[var(--border)] bg-[var(--bg)] px-4 py-3 outline-none focus:border-clay"
        />
      </label>
      <label className="grid gap-2 text-sm">
        Teléfono
        <input
          required
          type="tel"
          inputMode="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="7777 1234"
          className="rounded-sm border border-[var(--border)] bg-[var(--bg)] px-4 py-3 outline-none focus:border-clay"
        />
      </label>
      <label className="grid gap-2 text-sm">
        Contanos
        <textarea
          required
          minLength={10}
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Dónde está tu local, o cómo te gustaría vender el café."
          className="rounded-sm border border-[var(--border)] bg-[var(--bg)] px-4 py-3 outline-none focus:border-clay"
        />
      </label>
      <input
        tabIndex={-1}
        autoComplete="off"
        value={company}
        onChange={(e) => setCompany(e.target.value)}
        className="absolute -left-[9999px] h-0 w-0"
        aria-hidden
      />
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <button
        type="submit"
        disabled={loading}
        className="sr-press rounded-full bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-6 py-3 font-medium disabled:opacity-50"
      >
        {loading ? "Enviando..." : "Pedir información"}
      </button>
    </form>
  );
}
