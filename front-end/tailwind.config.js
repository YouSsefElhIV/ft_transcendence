/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily:{
        inter: ["Inter", "sans-serif"],
        chess: ['"Noto Sans Symbols 2"', 'sans-serif'],
      }
    },
  },
  plugins: [
    require("tailwind-scrollbar"),
  ],
}