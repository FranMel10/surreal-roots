import { notFound } from "next/navigation";
import { getOrderConfirmationByField } from "@/lib/orders/getOrderConfirmation";
import { OrderConfirmationView } from "@/components/checkout/OrderConfirmationView";

export default async function ConfirmacionPage({ params }: { params: { orderId: string } }) {
  const data = await getOrderConfirmationByField("id", params.orderId);

  if (!data) notFound();

  return <OrderConfirmationView {...data} />;
}
