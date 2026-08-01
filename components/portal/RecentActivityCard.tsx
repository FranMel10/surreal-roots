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
  return (
    <div className="rounded-md border border-[var(--border)] bg-[var(--card)] p-5">
      <div className="flex items-center justify-between mb-3">
        <p className="font-medium">Tu último pedido</p>
        <span className="text-xs text-espresso-400 dark:text-espresso-100">{dateLabel}</span>
      </div>

      <div className="grid gap-1 mb-3">
        {items.map((item, idx) => (
          <p key={idx} className="text-sm text-espresso-400 dark:text-espresso-100">
            {item.quantity}× {item.productName}
          </p>
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-[var(--border)] pt-3">
        <span className="text-xs px-2 py-1 rounded-sm bg-espresso-50 dark:bg-espresso-700 text-espresso-400 dark:text-espresso-100">
          {STATUS_LABELS[status] ?? status}
        </span>
        <span className="font-medium">${total.toFixed(2)}</span>
      </div>
    </div>
  );
}
