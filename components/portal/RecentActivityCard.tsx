import Link from "next/link";

const STATUS_LABELS: Record<string, string> = {
  pending_payment: "Pendiente de pago",
  paid: "Pagado",
  preparing: "Preparando",
  ready: "Listo",
  completed: "Completado",
  cancelled: "Cancelado",
};

export function RecentActivityCard({
  dateLabel,
  items,
  total,
  status,
}: {
  dateLabel: string;
  items: { quantity: number; productName: string }[];
  total: number;
  status: string;
}) {
  const headline = items[0]
    ? items.length > 1
      ? `${items[0].productName} +${items.length - 1}`
      : items[0].productName
    : "Pedido";

  return (
    <Link href="/portal/pedidos" className="sr-card p-4 flex items-center gap-3">
      <div className="w-12 h-12 rounded-[14px] bg-[#2a211b] flex items-center justify-center text-xl shrink-0">
        🧊
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-cream truncate">{headline}</p>
        <p className="text-[11px] text-cream/45">
          {dateLabel} · {STATUS_LABELS[status] ?? status}
        </p>
      </div>
      <p className="font-medium text-cream shrink-0">${total.toFixed(2)}</p>
      <span className="text-cream/35" aria-hidden>
        ›
      </span>
    </Link>
  );
}
