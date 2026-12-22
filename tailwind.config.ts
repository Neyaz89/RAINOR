import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  safelist: [
    'bg-brand-blue',
    'bg-brand-red',
    'text-brand-blue',
    'text-brand-red',
    'border-brand-blue',
    'border-brand-red',
    'hover:bg-brand-blue',
    'hover:bg-brand-red',
    'hover:text-brand-blue',
    'hover:text-brand-red',
  ],
  theme: {
    extend: {
      colors: {
        // RAINOR Logo Color Scheme
        brand: {
          blue: {
            DEFAULT: "#0056B8", // Royal Blue - Main brand color from logo
            50: "#E6F0FF",
            100: "#CCE0FF",
            200: "#99C2FF",
            300: "#66A3FF",
            400: "#3385FF",
            500: "#0056B8", // Main blue from logo
            600: "#004799",
            700: "#00387A",
            800: "#00295C",
            900: "#001A3D",
          },
          red: {
            DEFAULT: "#DC143C", // Crimson Red - Secondary brand color from logo
            50: "#FFE6EC",
            100: "#FFCCD8",
            200: "#FF99B1",
            300: "#FF668A",
            400: "#FF3363",
            500: "#DC143C", // Main red from logo
            600: "#B01030",
            700: "#840C24",
            800: "#580818",
            900: "#2C040C",
          },
          dark: {
            DEFAULT: "#2D2D2D", // Deep charcoal
            50: "#F7F7F7",
            100: "#E8E8E8",
            200: "#D1D1D1",
            300: "#A8A8A8",
            400: "#6B6B6B",
            500: "#2D2D2D",
            600: "#242424",
            700: "#1A1A1A",
            800: "#141414",
            900: "#0A0A0A",
          },
          cream: {
            DEFAULT: "#FFF8F3", // Warm background
            50: "#FFFEFD",
            100: "#FFF8F3",
            200: "#FFF1E6",
            300: "#FFE9D9",
            400: "#FFD9BF",
            500: "#FFC299",
          },
        },
        // Alias for easy use
        'brand-blue': "#0056B8",
        'brand-red': "#DC143C",
        'red-tint': "#FFF5F7",
        'warm-cream': "#FFF8F3",
        'warm-beige': "#F5F1ED",
        charcoal: "#2D2D2D",
        'light-gray': "#F8F8F8",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
      },
    },
  },
  plugins: [],
};

export default config;
