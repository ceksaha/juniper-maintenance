/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#1e3a8a",
        accent: "#2563eb",
        success: "#15803d",
        warning: "#d97706",
        danger: "#991b1b",
      },
      backgroundImage: {
        "hero-gradient": "linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)",
      },
    },
  },
  plugins: [],
};