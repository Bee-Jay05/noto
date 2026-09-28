import type { Config } from "tailwindcss"

const config: Config = {
  darkMode: ["class", ".dark"],
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/pages/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      zIndex: {
        '9999': '9999',
      },
      colors: {
        sticky: {
          yellow: '#FEF08A',
          green: '#BBF7D0',
          blue: '#BAE6FD',
          pink: '#FBCFE8',
          purple: '#E9D5FF',
          orange: '#FED7AA',
        }
      },
      fontFamily: {
        poppins: ["var(--font-poppins)", "sans-serif"],
      }
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}

export default config