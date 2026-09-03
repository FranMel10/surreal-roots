import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { AppClerkProvider } from "@/components/auth/AppClerkProvider";
import { RegisterServiceWorker } from "@/components/pwa/RegisterServiceWorker";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: "Surreal Roots Coffee",
  description: "Ordená tu café. Pickup o delivery. Gana puntos con cada pedido.",
  applicationName: "Surreal Roots",
  appleWebApp: {
    capable: true,
    title: "Surreal Roots",
    statusBarStyle: "default",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#211511",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const inner = (
    <>
      <RegisterServiceWorker />
      {children}
    </>
  );

  return (
    <html lang="es" className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-body min-h-screen">
        {publishableKey ? <AppClerkProvider publishableKey={publishableKey}>{inner}</AppClerkProvider> : inner}
      </body>
    </html>
  );
}
