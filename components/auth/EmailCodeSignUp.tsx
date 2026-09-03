"use client";

import { useState } from "react";
import { useSignUp } from "@clerk/nextjs";
import type { SetActive, SignUpResource } from "@clerk/types";

function clerkErrorMessage(err: unknown): string {
  if (err && typeof err === "object" && "errors" in err) {
    return (err as { errors: { message: string }[] }).errors?.[0]?.message ?? "";
  }
  return "";
}

async function finishSignUp(
  signUp: SignUpResource,
  activate: SetActive,
  email: string,
  redirectUrl: string
) {
  let current = signUp;

  for (let i = 0; i < 4; i++) {
    if (current.status === "complete" && current.createdSessionId) {
      await activate({ session: current.createdSessionId });
      window.location.assign(redirectUrl);
      return;
    }

    const missing = current.missingFields ?? [];
    if (missing.length === 0) break;

    const patch: {
      firstName?: string;
      lastName?: string;
      username?: string;
      password?: string;
      legalAccepted?: boolean;
    } = {};
    const local = email.split("@")[0]?.replace(/[^a-zA-Z0-9]/g, "").slice(0, 16) || "cliente";

    if (missing.includes("first_name")) patch.firstName = local.slice(0, 20) || "Cliente";
    if (missing.includes("last_name")) patch.lastName = "SR";
    if (missing.includes("username")) patch.username = `sr${Date.now().toString(36)}`;
    if (missing.includes("password")) patch.password = `Sr.${crypto.randomUUID()}Aa1!`;
    if (missing.includes("legal_accepted")) patch.legalAccepted = true;

    if (Object.keys(patch).length === 0) break;
    current = await current.update(patch);
  }

  const leftover = (current.missingFields ?? []).join(", ");
  throw new Error(
    leftover
      ? `Clerk todavía pide: ${leftover}. En el dashboard de la app: User & authentication → Email, phone, username → apagá Password y Username.`
      : "Clerk no terminó de crear la sesión. Revisá que Email verification esté activo."
  );
}

function EmailCodeSignUpReady({
  client,
  activate,
  redirectUrl,
  initialEmail = "",
}: {
  client: SignUpResource;
  activate: SetActive;
  redirectUrl: string;
  initialEmail?: string;
}) {
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await client.create({ emailAddress: email.trim() });
      await client.prepareEmailAddressVerification({ strategy: "email_code" });
      setStep("code");
    } catch (err) {
      const message = err && typeof err === "object" && "errors" in err
        ? (err as { errors: { message: string }[] }).errors?.[0]?.message
        : null;
      setError(message ?? "No se pudo crear la cuenta. Si ya existe, usá Entrar.");
    } finally {
      setLoading(false);
    }
  }

  async function confirmCode(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await client.attemptEmailAddressVerification({ code: code.trim() });
      await finishSignUp(result, activate, email.trim(), redirectUrl);
      return;
    } catch (err) {
      const message = clerkErrorMessage(err) || (err instanceof Error ? err.message : "");
      setError(message || "Código inválido.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={step === "email" ? sendCode : confirmCode}
      className="w-full max-w-md rounded-md border border-[var(--border)] bg-[var(--card)] p-5 grid gap-3"
    >
      {step === "email" ? (
        <>
          <label className="text-sm">Correo</label>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="vos@correo.com"
            className="w-full rounded-sm border border-[var(--border)] bg-[var(--bg)] px-4 py-3 outline-none focus:border-clay"
          />
        </>
      ) : (
        <>
          <p className="text-sm">Te mandamos un código a {email}.</p>
          <input
            inputMode="numeric"
            autoComplete="one-time-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Código de 6 dígitos"
            className="w-full rounded-sm border border-[var(--border)] bg-[var(--bg)] px-4 py-3 outline-none focus:border-clay"
          />
        </>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-6 py-3 font-medium disabled:opacity-50"
      >
        {loading ? "Esperá…" : step === "email" ? "Enviar código" : "Crear cuenta"}
      </button>
      {step === "code" && (
        <button type="button" className="text-sm text-clay" onClick={() => setStep("email")}>
          Usar otro correo
        </button>
      )}
    </form>
  );
}

export function EmailCodeSignUp({
  redirectUrl,
  initialEmail,
}: {
  redirectUrl: string;
  initialEmail?: string;
}) {
  const { isLoaded, signUp, setActive } = useSignUp();

  if (!isLoaded || !signUp || !setActive) {
    return <p className="text-sm text-center">Cargando el registro…</p>;
  }

  return (
    <EmailCodeSignUpReady
      client={signUp}
      activate={setActive}
      redirectUrl={redirectUrl}
      initialEmail={initialEmail}
    />
  );
}
