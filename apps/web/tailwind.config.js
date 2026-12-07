/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#07080f",
        panel: "#141722",
        mist: "#d5def2",
        cyan: "#3ee0c5",
        magenta: "#ff4d8d",
        sand: "#f5c16c",
        logo: "#F6A31A",
      },
      fontFamily: {
        sans: ["Segoe UI", "Bahnschrift", "sans-serif"],
        mono: ["Cascadia Code", "Consolas", "monospace"],
      },
      keyframes: {
        depart: {
          "0%": { transform: "translateX(0)", opacity: "1" },
          "100%": { transform: "translateX(180px)", opacity: "0" },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "25%": { transform: "translateX(-6px)" },
          "75%": { transform: "translateX(6px)" },
        },
        sway: {
          "0%, 100%": { transform: "rotate(-3deg)" },
          "50%": { transform: "rotate(3deg)" },
        },
        rise: {
          "0%": { transform: "translateY(10px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        "logo-arrive": {
          "0%": { transform: "scale(0.7)", opacity: "0" },
          "70%": { transform: "scale(1.04)", opacity: "1" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        "logo-glow": {
          "0%, 100%": { opacity: "0.35", transform: "scale(0.92)" },
          "50%": { opacity: "0.85", transform: "scale(1.08)" },
        },
      },
      animation: {
        depart: "depart 2.2s ease-in forwards",
        shake: "shake 0.35s ease-in-out",
        sway: "sway 1.6s ease-in-out infinite",
        rise: "rise 0.6s ease-out both",
        "logo-arrive": "logo-arrive 1.6s ease-out both",
        "logo-glow": "logo-glow 2.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
