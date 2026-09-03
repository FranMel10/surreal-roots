"use client";

import { useState } from "react";
import { useSignIn } from "@clerk/nextjs";
import type { SignInResource, SetActive } from "@clerk/types";

function clerkErrorMessage(err: unknown): string {
  if (err && typeof err === "object" && "errors" in err) {
    return (err as { errors: { message: string; code?: string }[] }).errors?.[0]?.message ?? "";
  }
  return "";
}

function isMissingAccount(err: unknown): boolean {
  const text = clerkErrorMessage(err).toLowerCase();
  const code =
    err && typeof err === "object" && "errors" in err
      ? (err as { errors: { code?: string }[] }).errors?.[0]?.code ?? ""
      : "";
  return (
    code === "form_identifier_not_found" ||
    text.includes("couldn't find your account") ||
    text.includes("could not find")
  );
}

function EmailCodeSignInReady({
  client,
  activate,
  redirectUrl,
  onNeedSignUp,
}: {
  client: SignInResource;
  activate: SetActive;
  redirectUrl: string;
  onNeedSignUp: (email: string) => void;
}) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await client.create({ identifier: email.trim() });
      const emailFactor = result.supportedFirstFactors?.find((f) => f.strategy === "email_code");
      if (emailFactor && emailFactor.strategy === "email_code") {
        await client.prepareFirstFactor({
          strategy: "email_code",
          emailAddressId: emailFactor.emailAddressId,
        });
        setStep("code");
      } else {
        setError("Este correo no pudo entrar con código. Probá crear cuenta en Afiliate.");
      }
    } catch (err) {
      if (isMissingAccount(err)) {
        onNeedSignUp(email.trim());
        return;
      }
      const message = clerkErrorMessage(err);
      setError(message || "No se pudo enviar el código. Si no tenés cuenta, afiliate.");
    } finally {
      setLoading(false);
    }
  }

  async function confirmCode(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await client.attemptFirstFactor({ strategy: "email_code", code: code.trim() });
      if (result.status === "complete" && result.createdSessionId) {
        await activate({ session: result.createdSessionId });
        window.location.assign(redirectUrl);
        return;
      }
      setError("El código no alcanzó. Intentá de nuevo.");
    } catch (err) {
      const message = err && typeof err === "object" && "errors" in err
        ? (err as { errors: { message: string }[] }).errors?.[0]?.message
        : null;
      setError(message ?? "Código inválido.");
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
        {loading ? "Esperá…" : step === "email" ? "Enviar código" : "Entrar"}
      </button>
      {step === "code" && (
        <button type="button" className="text-sm text-clay" onClick={() => setStep("email")}>
          Usar otro correo
        </button>
      )}
    </form>
  );
}

export function EmailCodeSignIn({
  redirectUrl,
  onNeedSignUp,
}: {
  redirectUrl: string;
  onNeedSignUp?: (email: string) => void;
}) {
  const { isLoaded, signIn, setActive } = useSignIn();

  if (!isLoaded || !signIn || !setActive) {
    return <p className="text-sm text-center">Cargando el acceso…</p>;
  }

  return (
    <EmailCodeSignInReady
      client={signIn}
      activate={setActive}
      redirectUrl={redirectUrl}
      onNeedSignUp={onNeedSignUp ?? (() => {})}
    />
  );
}
