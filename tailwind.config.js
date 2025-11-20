/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0a0a0a',
        text: '#e0e0e0',
        primary: '#E53E33',
        category: {
          oral: '#E53E33',
          writing: '#F4A460',
          print: '#9370DB',
          visual: '#FF6B6B',
          audio: '#4ECDC4',
          electronic: '#45B7D1',
          broadcast: '#96CEB4',
          digital: '#DDA15E',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'sans-serif'],
        mono: ['Sono', 'monospace'],
      },
    },
  },
  plugins: [],
}
