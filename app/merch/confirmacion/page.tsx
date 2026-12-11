import { MerchConfirmationByQuery } from "@/components/merch/MerchConfirmation";

export default function Page({ searchParams }: { searchParams: { identificador?: string } }) {
  return <MerchConfirmationByQuery searchParams={searchParams} />;
}
