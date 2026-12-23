import { createThemes } from "tw-colors";

/*
  Plugin tw-colors sẽ tạo ra 2 bộ biến CSS ứng với theme light và dark.
  Mỗi key (white, black, grey, …) sẽ trở thành CSS variable.
  Khi bạn set theme bằng data-theme="light" hoặc data-theme="dark", plugin sẽ thay đổi giá trị các biến đó.

*/

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    fontSize: {
      sm: "12px",
      base: "14px",
      xl: "16px",
      "2xl": "20px",
      "3xl": "28px",
      "4xl": "38px",
      "5xl": "50px",
    },
    extend: {
      fontFamily: {
        inter: ["'Inter'", "sans-serif"],
        gelasio: ["'Gelasio'", "serif"],
      },
    },
  },
  plugins: [
    createThemes({
      light: {
        white: "#FFFFFF",
        black: "#242424",
        grey: "#F3F3F3",
        "dark-grey": "#6B6B6B",
        lavender: "#e6e6fa",
        "pink-pastel": "#FFDCE3",
        facebook: "#1877F2",
        red: "#FF4E4E",
        transparent: "transparent",
        twitter: "#1DA1F2",
        purple: "#8B46FF",
      },
      dark: {
        white: "#18181B",
        black: "#EDEDEF",
        grey: "#2B2B30",
        "dark-grey": "#A6A6B0",
        lavender: "#3A3A44",
        "pink-pastel": "#4C2531",
        facebook: "#5AA2FF",
        red: "#F87171",
        transparent: "transparent",
        twitter: "#4DB5F5",
        purple: "#B79CFF",
      },
    }),
  ],
};