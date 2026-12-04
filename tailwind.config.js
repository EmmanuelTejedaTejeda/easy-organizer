/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#090B10",
        surface: "#0E121A",
        surfaceElevated: "#161B26",
        borderSubtle: "rgba(255, 255, 255, 0.08)",
        borderHighlight: "rgba(255, 255, 255, 0.16)",
        studioBg: "#090B10",
        studioSurface: "#0E121A",
        studioCard: "#121722",
        studioElevated: "#181E2C",
        studioBorder: "rgba(255, 255, 255, 0.08)",
        studioBorderHover: "rgba(255, 255, 255, 0.16)",
        accentPrimary: "#10B981",
        accentCyan: "#06B6D4",
        accentIndigo: "#6366F1",
        textMain: "#F8FAFC",
        textMuted: "#94A3B8",
        textSubtle: "#64748B",
      },
      fontFamily: {
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
        mono: ["JetBrains Mono", "SF Mono", "Cascadia Code", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};
