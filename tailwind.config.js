/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,jsx}",
    "./src/components/**/*.{js,jsx}",
    "./src/app/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#F4287B",
        secondary: "#0B68A6",
        background: "#F4F2EE",
      },
    },
  },
  plugins: [],
};
