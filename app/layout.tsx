import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { AppClerkProvider } from "@/components/auth/AppClerkProvider";
import { RegisterServiceWorker } from "@/components/pwa/RegisterServiceWorker";
import { TouchPress } from "@/components/ui/TouchPress";
import { CookieNotice } from "@/components/legal/CookieNotice";
import { SeasonDecor } from "@/components/season/SeasonDecor";
import { LocaleProvider } from "@/components/i18n/LocaleProvider";
import { getLocale } from "@/lib/i18n/getLocale";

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
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: "Surreal Roots",
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#120e0b",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = getLocale();
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const inner = (
    <>
      <RegisterServiceWorker />
      <TouchPress />
      {children}
      <CookieNotice />
    </>
  );

  return (
    <html lang={locale} className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-body min-h-screen">
        <LocaleProvider locale={locale}>
          <SeasonDecor />
          {publishableKey ? <AppClerkProvider publishableKey={publishableKey}>{inner}</AppClerkProvider> : inner}
        </LocaleProvider>
      </body>
    </html>
  );
}
