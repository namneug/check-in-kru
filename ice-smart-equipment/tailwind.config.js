/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Sarabun"', 'sans-serif'], // เพิ่มฟอนต์ภาษาไทยสวยๆ (ถ้ามี)
      },
    },
  },
  plugins: [],
}