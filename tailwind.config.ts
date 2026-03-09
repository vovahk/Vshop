import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{inc,js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{inc,js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{inc,js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
      },
    },
  },
  plugins: [],
};
export default config;
