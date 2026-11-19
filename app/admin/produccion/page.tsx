import { AdminSection } from "@/components/admin/AdminSection";

export default function AdminProduccionPage() {
  return (
    <AdminSection
      title="Producción"
      lede="Empacar convierte café a granel en bolsas listas para vender. Si falta un material, no se empaca."
      points={[
        {
          title: "Ejemplo de 10 bolsas Classic",
          text: "Restan 10 libras de granel, 10 bolsas y los stickers que esa presentación use. Entran 10 bolsas terminadas. Pacamara funciona igual, con su propia lista de materiales.",
        },
        {
          title: "La lista se configura",
          text: "Cada presentación dice cuánto granel, cuántas bolsas y qué stickers lleva. No queda fijo en el código.",
        },
        {
          title: "Queda registrado",
          text: "Fecha, responsable, cantidades y merma. El lote no se borra; una corrección es otro movimiento.",
        },
      ]}
    />
  );
}
