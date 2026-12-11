import { Abril_Fatface } from "next/font/google";
import { getCurrentCustomerId } from "@/lib/customer";
import { MerchCartProvider } from "@/lib/merch/cart";
import { MerchHeader } from "@/components/merch/MerchHeader";

const abril = Abril_Fatface({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-merch",
});

export const metadata = {
  title: "Surreal Merch",
  description: "Wear your imagination. Art-inspired pieces from Surreal Roots.",
};

export default async function MerchLayout({ children }: { children: React.ReactNode }) {
  const customerId = await getCurrentCustomerId();

  return (
    <MerchCartProvider>
      <div className={`${abril.variable} merch-root min-h-screen`}>
        <MerchHeader signedIn={Boolean(customerId)} />
        {children}
      </div>
    </MerchCartProvider>
  );
}
