import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { forest: "#243D35", lime: "#D5ED8A", peach: "#F0B5A3", lav: "#E9E7F5", sage: "#D7E8DB", plum: "#392D42", blush: "#EBC1CF", ink: "#252A27" },
    fontFamily: { serif: ["var(--font-serif)", "serif"], sans: ["var(--font-sans)", "sans-serif"] },
  } },
  plugins: [],
};
export default config;
