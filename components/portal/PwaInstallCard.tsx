export function PwaInstallCard() {
  return (
    <div className="rounded-md border border-[var(--border)] bg-[var(--card)] p-5 mb-6">
      <p className="font-medium mb-1">Instalar la app</p>
      <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-3">
        Así la tenés en el inicio, como una app, sin App Store.
      </p>
      <ul className="text-sm grid gap-2">
        <li>
          <span className="font-medium">iPhone:</span> en Safari, tocá Compartir y después “Agregar a
          pantalla de inicio”.
        </li>
        <li>
          <span className="font-medium">Android:</span> en Chrome, menú ⋮ y “Instalar app” o “Agregar a
          pantalla principal”.
        </li>
      </ul>
    </div>
  );
}
