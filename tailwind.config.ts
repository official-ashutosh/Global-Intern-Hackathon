import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: { "2xl": "1400px" },
    },
    extend: {
      colors: {
        // Surface tokens (dark first)
        bg: {
          DEFAULT: "#070814",
          subtle: "#0B0D1F",
          surface: "#11132A",
          elevated: "#171935",
        },
        border: {
          DEFAULT: "rgba(255,255,255,0.08)",
          strong: "rgba(255,255,255,0.14)",
        },
        fg: {
          DEFAULT: "#E6E8F2",
          muted: "#9AA0B4",
          subtle: "#6B7088",
        },
        // Quantum brand
        quantum: {
          50: "#F1ECFF",
          100: "#E5DCFF",
          200: "#CDB9FF",
          300: "#B194FF",
          400: "#9670FB",
          500: "#7C3AED",
          600: "#6926D6",
          700: "#5519B0",
          800: "#3F1186",
          900: "#270857",
        },
        cyan: {
          400: "#22D3EE",
          500: "#06B6D4",
        },
        // Risk semantic
        risk: {
          critical: "#F43F5E",
          high: "#F97316",
          medium: "#EAB308",
          low: "#22C55E",
          safe: "#06B6D4",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        mono: [
          "JetBrains Mono",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "monospace",
        ],
        display: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "quantum-gradient":
          "linear-gradient(135deg, #7C3AED 0%, #A855F7 35%, #6366F1 70%, #22D3EE 100%)",
        "quantum-radial":
          "radial-gradient(ellipse at top, rgba(124,58,237,0.35) 0%, rgba(7,8,20,0) 60%)",
        "grid-pattern":
          "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
      },
      backgroundSize: {
        grid: "48px 48px",
      },
      boxShadow: {
        glow: "0 0 32px rgba(124,58,237,0.35), 0 0 64px rgba(124,58,237,0.15)",
        "glow-cyan": "0 0 24px rgba(34,211,238,0.35)",
        "glow-critical":
          "0 0 16px rgba(244,63,94,0.45), 0 0 32px rgba(244,63,94,0.18)",
        card:
          "0 1px 0 rgba(255,255,255,0.06) inset, 0 10px 30px rgba(0,0,0,0.35)",
        elevated:
          "0 1px 0 rgba(255,255,255,0.08) inset, 0 20px 60px rgba(0,0,0,0.45)",
      },
      borderRadius: {
        lg: "0.75rem",
        xl: "1rem",
        "2xl": "1.25rem",
        "3xl": "1.5rem",
      },
      keyframes: {
        aurora: {
          "0%, 100%": { transform: "translate3d(0,0,0) rotate(0deg)" },
          "50%": { transform: "translate3d(0,-2%,0) rotate(180deg)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        pulseGlow: {
          "0%,100%": {
            boxShadow:
              "0 0 0 0 rgba(244,63,94,0.45), 0 0 14px rgba(244,63,94,0.35)",
          },
          "50%": {
            boxShadow:
              "0 0 0 6px rgba(244,63,94,0.0), 0 0 22px rgba(244,63,94,0.55)",
          },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        sweep: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        ringPulse: {
          "0%": { transform: "scale(0.9)", opacity: "0.6" },
          "100%": { transform: "scale(1.6)", opacity: "0" },
        },
        ticker: {
          "0%": { transform: "translateY(0)" },
          "100%": { transform: "translateY(-50%)" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        aurora: "aurora 14s ease-in-out infinite",
        shimmer: "shimmer 2.4s linear infinite",
        "pulse-glow": "pulseGlow 1.6s ease-in-out infinite",
        "fade-up": "fade-up 0.5s ease-out both",
        sweep: "sweep 4s linear infinite",
        "ring-pulse": "ringPulse 1.8s ease-out infinite",
        ticker: "ticker 18s linear infinite",
        marquee: "marquee 30s linear infinite",
      },
    },
  },
  plugins: [animate],
} satisfies Config;
