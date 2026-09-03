import Link from "next/link";

export function CompleteProfileCard() {
  return (
    <div className="rounded-md border border-clay bg-[var(--card)] p-5">
      <p className="font-medium mb-1">Café de feria</p>
      <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-3">
        Completá nombre y cumpleaños en tu perfil. Con eso te damos un código de un uso, validable
        en caja. No es el 15% de la libra ni el cashback.
      </p>
      <Link href="/portal/perfil" className="text-sm text-clay font-medium">
        Completar perfil
      </Link>
    </div>
  );
}
