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
      },
      colors:{
        primary: "#10182B",
        secondary: "#16233e85",
        text_primary: "#F5F5F5",
        text_secondary: "#B8C0CC",
        error_border: "#750000",
        error_bg: "#3e161759",
        error_card_bg: "#3E0300",
        error_text: "#FF5F57",
        success_text: "#30D158",
        success_border: "#146B2E",
        success_card_bg: "#062B14",
        hover_border: "#b8c0cc31",
        golden: "#997E25",
        bright_golden: "#FFC300",
        border_color: "#ffffff23",
        light_golden: "#3E3A00"
      }
    },
  },
  plugins: [
    require("tailwind-scrollbar"),
  ],
}

//new user password uername=test    HHfkjhfds8$

