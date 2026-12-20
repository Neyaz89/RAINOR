import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  safelist: [
    'bg-royal-blue',
    'bg-cosmic-red',
    'text-royal-blue',
    'text-cosmic-red',
    'border-royal-blue',
    'border-cosmic-red',
    'hover:bg-royal-blue',
    'hover:bg-cosmic-red',
    'hover:text-royal-blue',
    'hover:text-cosmic-red',
  ],
  theme: {
    extend: {
      colors: {
        // RAINOR Brand Colors from Logo
        brand: {
          red: {
            DEFAULT: "#C10000", // Cosmic Red
            50: "#FEF2F2",
            100: "#FEE2E2",
            200: "#FECACA",
            300: "#FCA5A5",
            400: "#F87171",
            500: "#C10000",
            600: "#A00000",
            700: "#820000",
            800: "#660000",
            900: "#4D0000",
          },
          blue: {
            DEFAULT: "#004fa7", // Royal Blue
            50: "#EFF6FF",
            100: "#DBEAFE",
            200: "#BFDBFE",
            300: "#93C5FD",
            400: "#60A5FA",
            500: "#004fa7",
            600: "#004291",
            700: "#00367A",
            800: "#002A63",
            900: "#001F4D",
          },
        },
        // Alias for consistency
        'royal-blue': "#004fa7",
        'cosmic-red': "#C10000",
        charcoal: "#171717",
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
