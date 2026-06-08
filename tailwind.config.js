/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        display: ['Syne', 'sans-serif'],
      },
      colors: {
        brand: {
          50:  '#eef4ff',
          100: '#d9e6ff',
          500: '#3b6ef5',
          600: '#2355e0',
          700: '#1a42c4',
          900: '#0f2470',
        }
      }
    }
  },
  plugins: [],
}