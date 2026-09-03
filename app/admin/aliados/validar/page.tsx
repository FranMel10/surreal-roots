import { RedemptionValidator } from "@/components/admin/RedemptionValidator";

// Sin link en la nav a propósito: /admin todavía no tiene login, y esta
// pantalla es la que marca códigos como usados. Se comparte la URL directa
// con quien valida en el local hasta que exista autenticación.
export default function ValidarCodigoPage() {
  return (
    <div className="px-6 py-8 max-w-lg mx-auto">
      <h2 className="font-display text-2xl mb-2">Validar código</h2>
      <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-6">
        Pedile al cliente el código de su celular. Sirve para el café de feria, recompensas y beneficios de aliados. Cada código es de un solo uso.
      </p>
      <RedemptionValidator />
    </div>
  );
}
