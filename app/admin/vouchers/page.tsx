import { createServiceClient } from "@/lib/supabase/server";
import { VoucherForm } from "@/components/admin/VoucherForm";

export default async function AdminVouchersPage() {
  const supabase = createServiceClient();
  const { data: vouchers } = await supabase
    .from("discount_vouchers")
    .select("id, code, name, amount, per_libra, active, max_uses, uses_count")
    .order("created_at", { ascending: false });

  return (
    <div className="px-4 py-5 sm:px-6 sm:py-8 max-w-2xl mx-auto">
      <h2 className="font-display text-2xl mb-1">Vouchers de descuento</h2>
      <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-8">
        Creá el código y pasáselo a tus clientes premium para que lo escriban en el checkout. Un
        pedido acepta un solo código: no se combina con otro voucher. El 15% de la primera libra y
        el cashback siguen aparte.
      </p>

      <div className="grid gap-6">
        {vouchers?.length ? (
          vouchers.map((voucher) => (
            <div key={voucher.id} className="grid gap-2">
              <div className="flex justify-between items-center gap-3">
                <p className="text-sm text-espresso-400 dark:text-espresso-100">
                  {voucher.per_libra
                    ? `$${Number(voucher.amount).toFixed(2)} por libra`
                    : `$${Number(voucher.amount).toFixed(2)} por pedido`}
                </p>
                <span
                  className={`text-xs px-2 py-1 rounded-sm ${
                    voucher.active ? "bg-green-100 text-green-800" : "bg-espresso-50 text-espresso-400"
                  }`}
                >
                  {voucher.active ? "Activo" : "Inactivo"}
                </span>
              </div>
              <VoucherForm
                voucher={{
                  id: voucher.id,
                  code: voucher.code,
                  name: voucher.name,
                  amount: Number(voucher.amount),
                  per_libra: voucher.per_libra,
                  active: voucher.active,
                  max_uses: voucher.max_uses,
                  uses_count: voucher.uses_count,
                }}
              />
            </div>
          ))
        ) : (
          <p className="text-sm text-espresso-400">Todavía no hay códigos. El de $1 por libra va acá abajo.</p>
        )}

        <div>
          <p className="font-medium mb-2">Nuevo voucher</p>
          <VoucherForm />
        </div>
      </div>
    </div>
  );
}
