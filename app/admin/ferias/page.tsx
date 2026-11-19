import { AdminSection } from "@/components/admin/AdminSection";

export default function AdminFeriasPage() {
  return (
    <AdminSection
      title="Ferias"
      lede="Cada feria tiene su inventario. No se mezcla con las libras del mes."
      points={[
        {
          title: "Lo que se compra de costumbre",
          text: "50 lb de Classic y 20 lb de Pacamara por feria. Se puede cambiar en cada evento. Hasta que se diga otra cosa al armar una compra, esa reserva es adicional a las 25 y 10 del mes.",
        },
        {
          title: "Qué se va a anotar",
          text: "Nombre, fecha, lugar, lo asignado, lo vendido, lo que volvió, lo usado en degustación y lo dañado. Al cierre se concilia lo que quedó.",
        },
        {
          title: "Las ventas se anotan a mano",
          text: "Salen de la reserva de esa feria. El panel para cargar cada evento es el siguiente paso; las metas de arriba son la referencia para comprar.",
        },
      ]}
    />
  );
}
