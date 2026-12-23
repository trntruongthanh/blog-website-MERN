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
      keyframes: {
        blink: {
          "0%, 94%, 100%": { transform: "scaleY(1)" },
          "97%": { transform: "scaleY(0.1)" },
        },
      },
      // Be Vietnam Pro: font thiết kế cho tiếng Việt, dấu hiển thị rõ và đều
      fontFamily: {
        sans: ["'Be Vietnam Pro'", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [
    /*
      primary: màu chính (nút, link, tab đang chọn)
      accent: điểm nhấn nhỏ (tim, chấm thông báo)
      tint-*: nền pastel của nhãn chủ đề, ink-*: màu chữ đi kèm (xem common/tag-color.js)
    */
    createThemes({
      light: {
        white: "#FFFFFF",
        black: "#1C2033",
        grey: "#F2F4FA",
        "dark-grey": "#5F6782",
        lavender: "#E3E8FB",
        "pink-pastel": "#FFE3DC",
        primary: "#3F5EE0",
        accent: "#F0654A",
        facebook: "#1877F2",
        red: "#DC3F4D",
        transparent: "transparent",
        twitter: "#1DA1F2",
        "tint-blue": "#E4EAFE",
        "ink-blue": "#3049B8",
        "tint-coral": "#FFE8E1",
        "ink-coral": "#A83E27",
        "tint-teal": "#DBF4EF",
        "ink-teal": "#0F6B5F",
        "tint-amber": "#FFF0CC",
        "ink-amber": "#80570A",
        "tint-pink": "#FCE4F0",
        "ink-pink": "#A02E68",
      },
      dark: {
        white: "#141722",
        black: "#E8EBF5",
        grey: "#212637",
        "dark-grey": "#A0A8BF",
        lavender: "#30374F",
        "pink-pastel": "#4A2A2C",
        primary: "#93A7FF",
        accent: "#FF8F78",
        facebook: "#5AA2FF",
        red: "#F87C86",
        transparent: "transparent",
        twitter: "#4DB5F5",
        "tint-blue": "#262F55",
        "ink-blue": "#B3C1FF",
        "tint-coral": "#45292A",
        "ink-coral": "#FFB4A3",
        "tint-teal": "#17393A",
        "ink-teal": "#8ADCCB",
        "tint-amber": "#3E3420",
        "ink-amber": "#F2CE83",
        "tint-pink": "#40273C",
        "ink-pink": "#F5AFD2",
      },
    }),
  ],
};