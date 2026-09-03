import type { Appearance } from "@clerk/types";

/** Paleta Surreal Roots sobre el componente oficial de Clerk. */
export const clerkAppearance: Appearance = {
  variables: {
    colorPrimary: "#8B5A3C",
    colorBackground: "#FBF8F3",
    colorText: "#211511",
    colorTextSecondary: "#6B5344",
    colorInputBackground: "#FBF8F3",
    colorInputText: "#211511",
    colorNeutral: "#E8DFD3",
    borderRadius: "0.375rem",
  },
  elements: {
    rootBox: "w-full mx-auto min-h-[420px]",
    card: "bg-[#FBF8F3] shadow-none border border-[#E8DFD3]",
    headerTitle: "text-[#211511]",
    headerSubtitle: "text-[#6B5344]",
    socialButtonsBlockButton: "border-[#E8DFD3]",
    formButtonPrimary: "bg-[#211511] hover:opacity-90",
    footerActionLink: "text-[#8B5A3C]",
  },
};
