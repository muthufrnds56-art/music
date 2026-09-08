/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        night: "#0B0B0F",
        panel: "#15151C",
        ink: "#F8FAFC",
        muted: "#9CA3AF",
        violetFlow: "#8B5CF6",
        pinkFlow: "#EC4899",
        blueFlow: "#38BDF8"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      boxShadow: {
        glow: "0 20px 80px rgba(139, 92, 246, 0.24)"
      }
    }
  },
  plugins: []
};
