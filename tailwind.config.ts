import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Paleta propia de Surreal Roots: espresso oscuro + crema cálido,
        // no el naranja/crema genérico de plantilla.
        cream: "#FBF8F3",
        espresso: {
          50: "#F5F1EC",
          100: "#E8DFD3",
          400: "#6B5344",
          700: "#3A281E",
          900: "#211511",
        },
        clay: "#B5714A", // acento único, no el terracota estándar (#D97757)
      },
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["var(--font-body)"],
        merch: ["var(--font-merch)", "Georgia", "serif"],
      },
      borderRadius: {
        sm: "4px",
        md: "8px",
      },
    },
  },
  plugins: [],
};

export default config;
