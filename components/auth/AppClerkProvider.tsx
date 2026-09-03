"use client";

import { ClerkProvider } from "@clerk/nextjs";

export function AppClerkProvider({
  publishableKey,
  children,
}: {
  publishableKey: string;
  children: React.ReactNode;
}) {
  return (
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
      {children}
    </ClerkProvider>
  );
}
