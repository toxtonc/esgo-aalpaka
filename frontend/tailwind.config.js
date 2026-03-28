/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: "#1a2e1f",
        moss: "#2d4a35",
        sage: "#4a7c5a",
        leaf: "#6aab7e",
        mist: "#c8dbc8",
        cream: "#f5f0e8",
        sand: "#e8dfd0",
        gold: "#c9a84c",
        ink: "#0f1a12",
      },
      fontFamily: {
        serif: ['Cormorant Garamond', 'serif'],
        sans: ['DM Sans', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
