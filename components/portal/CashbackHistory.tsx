type Tx = {
  id: string;
  type: string;
  amount: number;
  created_at: string;
};

const LABELS: Record<string, string> = {
  earn: "Ganado",
  redeem: "Usado en un pedido",
  adjustment: "Ajuste",
  expire: "Vencido",
};

export function CashbackHistory({ transactions }: { transactions: Tx[] }) {
  if (transactions.length === 0) {
    return (
      <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-6">
        Todavía no hay movimientos de cashback.
      </p>
    );
  }

  return (
    <div className="rounded-md border border-[var(--border)] bg-[var(--card)] p-5 mb-6">
      <p className="font-medium mb-3">Historial de cashback</p>
      <div className="grid gap-2">
        {transactions.map((tx) => {
          const spent = tx.type === "redeem";
          return (
            <div key={tx.id} className="flex justify-between text-sm">
              <span>
                {LABELS[tx.type] ?? tx.type}
                <span className="text-espresso-400 dark:text-espresso-100">
                  {" "}
                  ·{" "}
                  {new Date(tx.created_at).toLocaleDateString("es-SV", {
                    day: "numeric",
                    month: "short",
                  })}
                </span>
              </span>
              <span className={spent ? "text-espresso-400" : "text-clay"}>
                {spent ? "−" : "+"}${Number(tx.amount).toFixed(2)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
