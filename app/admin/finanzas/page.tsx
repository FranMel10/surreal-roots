import { AdminSection } from "@/components/admin/AdminSection";

export default function AdminFinanzasPage() {
  return (
    <AdminSection
      title="Finanzas"
      lede="Caja, presupuestos y gastos. Esta sección no mueve café ni confirma una recepción."
      points={[
        {
          title: "Qué se administra",
          text: "Caja chica, dinero entregado para compras, presupuestos aprobados, gastos de café, empaque, transporte, viáticos y pagos a proveedores.",
        },
        {
          title: "Qué se consulta",
          text: "Gastos del mes, compras hechas, dinero entregado y gastos que todavía no se justifican.",
        },
        {
          title: "Quién lo ve",
          text: "Finanzas y el administrador. Inventario puede conocer el costo de lo que solicita, no el saldo de la caja.",
        },
      ]}
    />
  );
}
