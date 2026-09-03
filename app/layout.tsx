import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { RegisterServiceWorker } from "@/components/pwa/RegisterServiceWorker";
import { isClerkEnabled } from "@/lib/auth/clerkEnabled";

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
};

export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const clerkOn = isClerkEnabled();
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
        {clerkOn && publishableKey ? (
          <ClerkProvider
            publishableKey={publishableKey}
            appearance={{
              variables: {
                colorPrimary: "#8B5A3C",
                colorBackground: "#FBF8F3",
                colorText: "#211511",
                borderRadius: "0.375rem",
              },
              elements: {
                rootBox: "w-full",
                card: "bg-[#FBF8F3] shadow-none",
              },
            }}
          >
            {inner}
          </ClerkProvider>
        ) : (
          inner
        )}
      </body>
    </html>
  );
}
