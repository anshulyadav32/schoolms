/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#effcf6',
          100: '#d8f7e9',
          200: '#b6edd5',
          300: '#83ddb0',
          400: '#4ec88d',
          500: '#22a269',
          600: '#1d7e56',
          700: '#1d6849',
          800: '#1d503e',
          900: '#1a4136',
        },
      },
      boxShadow: {
        soft: '0 10px 30px rgba(15, 23, 42, 0.08)',
      },
    },
  },
  plugins: [],
};
