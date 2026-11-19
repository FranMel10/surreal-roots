import { AdminSection } from "@/components/admin/AdminSection";

export default function AdminVentasPage() {
  return (
    <AdminSection
      title="Ventas"
      lede="Por ahora toda venta se anota a mano. Si el volumen crece, se puede conectar la tienda. Hoy el registro manual es la fuente de las salidas."
      points={[
        {
          title: "Cuatro canales",
          text: "Página web, tienda física, venta personal y feria. Cada una queda en el canal que corresponde, con fecha real, producto, cantidad y quién la anotó.",
        },
        {
          title: "La tienda sigue cobrando sola",
          text: "Wompi sigue marcando el pedido como pagado y acreditando cashback y puntos. Ese pago todavía no descuenta existencias.",
        },
        {
          title: "La feria no sale del mes",
          text: "Una venta de feria se descuenta de la reserva de esa feria. Una venta del mes sale de la operación mensual.",
        },
      ]}
    />
  );
}
