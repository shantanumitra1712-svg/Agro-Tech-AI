/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        forest: "#153e2e",
        leaf: "#659b4b",
        lime: "#c5e886",
        cream: "#f7f8f2",
        softgreen: "#edf4e7",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 8px 32px rgba(29, 61, 43, 0.06)",
      },
    },
  },
  plugins: [],
};
