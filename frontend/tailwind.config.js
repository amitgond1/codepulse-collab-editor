/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        slatebrand: {
          50: "#f5f7ff",
          100: "#eaedff",
          200: "#d7ddff",
          300: "#b6c0ff",
          400: "#8d9dff",
          500: "#6478ff",
          600: "#4f60e6",
          700: "#3f4cb8",
          800: "#333d91",
          900: "#2d3575"
        },
        mint: {
          400: "#31d0aa",
          500: "#18b990"
        },
        sand: "#f7f5ef",
        coal: "#10141e"
      },
      fontFamily: {
        sans: ["Space Grotesk", "ui-sans-serif", "system-ui"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular"]
      },
      boxShadow: {
        panel: "0 20px 50px rgba(16, 20, 30, 0.18)"
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" }
        },
        pulseSoft: {
          "0%, 100%": { opacity: "0.45" },
          "50%": { opacity: "1" }
        }
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        pulseSoft: "pulseSoft 1.6s ease-in-out infinite"
      }
    }
  },
  plugins: []
};
