/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        space0: "#050816",
        space1: "#080B1F",
        space2: "#0B1026",
        space3: "#11183A",
        cyanglow: "#22D3EE",
        violetglow: "#8B5CF6",
        magentaglow: "#C026D3",
      },
      fontFamily: {
        display: ["Space Grotesk", "sans-serif"],
        body: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};