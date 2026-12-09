/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "node_modules/flowbite-react/lib/esm/**/*.js",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ['"Playfair Display"', "Georgia", "serif"],
      },
      height: {
        100: "29rem",
        110: "35rem",
      },
      padding: {
        18: "4.5rem",
      },
      colors: {
        newarrival: "#fcf4e9",
        cream: "#f6f1ea",
        ink: "#111111",
        accent: "#c2410c",
        charcoal: "#36454F",
        darkGreen: "#023020",
        darkPurple: "#301934",
        jetBlack: "#343434",
        licorice: "#1B1212",
        matteBlack: "#28282B",
      },
    },
  },
  plugins: [
    require("daisyui"),
    require("flowbite/plugin"),
    require("tailwind-scrollbar"),
  ],
  daisyui: {
    themes: ["light"],
  },
};
