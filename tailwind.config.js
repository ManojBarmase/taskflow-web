/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'high-priority': '#ef4444', // Red
        'medium-priority': '#eab308', // Yellow
        'low-priority': '#22c55e', // Green
      },
    },
  },
  plugins: [],
}