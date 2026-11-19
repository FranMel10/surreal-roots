import { AdminSection } from "@/components/admin/AdminSection";

export default function AdminComprasPage() {
  return (
    <AdminSection
      title="Compras"
      lede="Una orden que todavía no llegó no aumenta el inventario. Solo entra lo que se recibe de verdad."
      points={[
        {
          title: "Inventario pide",
          text: "Ve el faltante contra la meta del mes y la reserva de feria, y arma la solicitud con cantidad, motivo y costo estimado. No ve cuánto dinero hay en caja.",
        },
        {
          title: "Compras ordena",
          text: "Elige proveedor, fecha y pedido. Puede registrar la recepción en papeles. La confirmación de lo que llegó físicamente la hace Inventario.",
        },
        {
          title: "Finanzas aprueba",
          text: "Aprueba o rechaza el presupuesto y registra el dinero entregado. Una recepción parcial suma solo las unidades que llegaron.",
        },
      ]}
    />
  );
}
