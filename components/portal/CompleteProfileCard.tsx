import Link from "next/link";

export function CompleteProfileCard() {
  return (
    <div className="sr-card p-5">
      <p className="font-medium text-cream mb-1">Completá tu perfil</p>
      <p className="text-sm text-cream/55 mb-3">
        Nombre y cumpleaños, para reconocerte en la casa. Eso no es cashback ni el 15% de la libra.
      </p>
      <Link href="/portal/perfil" className="sr-press inline-flex text-sm text-[var(--gold)] font-medium">
        Ir al perfil →
      </Link>
    </div>
  );
}
