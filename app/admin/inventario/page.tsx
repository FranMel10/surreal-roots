import { AdminSection } from "@/components/admin/AdminSection";

export default function AdminInventarioPage() {
  return (
    <AdminSection
      title="Inventario"
      lede="Un solo inventario físico. El mes y las ferias son destinos de esas mismas existencias, no dos montones duplicados."
      points={[
        {
          title: "Tres clases",
          text: "Café a granel, en libras en pantalla y en gramos por dentro. Materiales de empaque por unidad. Café terminado por bolsa. Classic y Pacamara son el punto de partida; se pueden agregar variedades y presentaciones.",
        },
        {
          title: "Qué se puede vender",
          text: "Disponible es lo físico menos lo reservado. No se deja el inventario en negativo y nadie edita el saldo a mano: cada cambio queda como un movimiento.",
        },
        {
          title: "Dos metas",
          text: "El mes pide 25 lb de Classic y 10 lb de Pacamara. La feria pide, aparte, 50 y 20. Esas cifras se podrán cambiar; hoy son la compra de siempre.",
        },
      ]}
    />
  );
}
