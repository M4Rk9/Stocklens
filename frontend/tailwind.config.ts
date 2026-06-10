import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#070a0f",
        panel: "#0d1118",
        line: "#1d2532",
        lime: "#c7f36b",
        muted: "#8992a3",
      },
      boxShadow: { glow: "0 0 40px rgba(199,243,107,.08)" },
    },
  },
  plugins: [],
} satisfies Config;
