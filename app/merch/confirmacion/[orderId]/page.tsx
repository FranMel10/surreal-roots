import { MerchConfirmationById } from "@/components/merch/MerchConfirmation";

export default function Page({ params }: { params: { orderId: string } }) {
  return <MerchConfirmationById params={params} />;
}
