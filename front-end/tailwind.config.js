// /** @type {import('tailwindcss').Config} */
// module.exports = {
//   content: [
//     "./src/**/*.{html,js,jsx,ts,tsx}",
//   ],
//   theme: {
//     extend: {
//       fontFamily:{
//         inter: ["Inter", "sans-serif"],
//         chess: ['"Noto Sans Symbols 2"', 'sans-serif'],
//       },
//       colors:{
//         primary: "#171630",
//         secondary: "#16233e85",
//         text_primary: "#F5F5F5",
//         text_secondary: "#B8C0CC",
//         error_border: "#750000",
//         error_bg: "#3e161759",
//         error_card_bg: "#3E0300",
//         error_text: "#FF5F57",
//         success_text: "#30D158",
//         success_border: "#146B2E",
//         success_card_bg: "#062B14",
//         hover_border: "#b8c0cc31",
//         golden: "#c5b500",
//         bright_golden: "#FFC300",
//         border_color: "#302e55",
//         light_golden: "#3E3A00"
//       },
//       keyframes: {
//         search : {
//           '0%': {bottom: '0', top: '-0.75rem'},
//           '20': {bottom: '0', top: '0'},
//           // '50': {top: '0'},
//           '40%': {bottom: '-0.75rem', top: '0'},
//           '60%': {bottom: '0', top: '0'},
//           // '80%': {},
//           '100%': {bottom: '0', top: '-0.75rem'}
//         },
//         bounceDot: {
//           '0%, 100%': { transform: 'translateY(0)', opacity: '0.35' },
//           '50%': { transform: 'translateY(-0.75rem)', opacity: '1' },
//         },
//         radarWave: {
//           '0%': { transform: 'scale(0.8)', opacity: '0.8' },
//           '100%': { transform: 'scale(2.4)', opacity: '0' },
//         },
//         chessSquareSpin: {
//           '0%': { transform: 'rotate(0deg) scale(0.9)', opacity: '0.6' },
//           '50%': { transform: 'rotate(180deg) scale(1.15)', opacity: '1' },
//           '100%': { transform: 'rotate(360deg) scale(0.9)', opacity: '0.6' },
//         },
//         SideLift : {
//           '0%': {transform: 'translateX(100%)'},
//           '100%': {transform: 'translateX(0)'}
//         },
//         LiftToRigth: {
//           '0%': {transform: 'translateX(0)'},
//           '100%' : {transform: 'translateX(100%)'}
//         }
//       },
//       animation: {
//         // search: 'search 1s infinite',
//         bounceDot: 'bounceDot 1.2s cubic-bezier(0.45, 0, 0.55, 1) infinite',
//         'search-dot': 'radarWave 0.7s cubic-bezier(0, 0.2, 0.8, 1) infinite',
//         'square-spin': 'chessSquareSpin 1.6s cubic-bezier(0.65, 0, 0.35, 1) infinite',
//         LiftSide: 'SideLift 0.5s ease-out forwards', 
//       }
//     },
//   },
//   plugins: [
//     require("tailwind-scrollbar"),
//   ],
//   daisyui: {
//     // base: false,  // ← This stops daisyUI from auto-styling HTML elements
//     // prefix: "du-"
//   },
// }

// //new user password uername=test    HHfkjhfds8$

// // module.exports = {
// //   content: [
// //     "./src/**/*.{html,js,jsx,ts,tsx}", // Adjust according to your project structure
// //   ],
// //   theme: {
// //     extend: {},
// //   },
// //   plugins: [
// //     require('daisyui'),
// //   ],
// // }



/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,js,jsx,ts,tsx}",
  ],
  theme: {
    screens: {
      'xs': '375px',
      'sm': '640px',
      'md': '768px',
      'lg': '1024px',
      'xl': '1280px',
      '2xl': '1536px',
    },
    extend: {
      fontFamily: {
        inter: ["Inter", "sans-serif"],
        chess: ['"Noto Sans Symbols 2"', 'sans-serif'],
      },
      colors: {
        primary: "#171630",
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
        golden: "#c5b500",
        bright_golden: "#FFC300",
        border_color: "#302e55",
        light_golden: "#656018" //3E3A00
      },
      keyframes: {
        bounceDot: {
          '0%, 100%': { transform: 'translateY(0)', opacity: '0.35' },
          '50%': { transform: 'translateY(-0.75rem)', opacity: '1' },
        },
        radarWave: {
          '0%': { transform: 'scale(0.8)', opacity: '0.8' },
          '100%': { transform: 'scale(2.4)', opacity: '0' },
        },
        chessSquareSpin: {
          '0%': { transform: 'rotate(0deg) scale(0.9)', opacity: '0.6' },
          '50%': { transform: 'rotate(180deg) scale(1.15)', opacity: '1' },
          '100%': { transform: 'rotate(360deg) scale(0.9)', opacity: '0.6' },
        },
        SideLift: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' }
        },
      },
      animation: {
        bounceDot: 'bounceDot 1.2s cubic-bezier(0.45, 0, 0.55, 1) infinite',
        'search-dot': 'radarWave 0.7s cubic-bezier(0, 0.2, 0.8, 1) infinite',
        'square-spin': 'chessSquareSpin 1.6s cubic-bezier(0.65, 0, 0.35, 1) infinite',
        LiftSide: 'SideLift 0.5s ease-out forwards', 
      }
    },
  },
  plugins: [
    require("tailwind-scrollbar"),
  ],
}