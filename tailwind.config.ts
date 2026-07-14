/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        vaultBlack: '#0D0D0D',
        vaultCharcoal: '#171717',
        vaultCrimson: '#8B0000',
        vaultBurgundy: '#B11226',
      },
    },
  },
  plugins: [],
}