/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{html,js,svelte,ts}"],
  theme: {
    borderRadius: {
      none: "0",
      sm: "0",
      DEFAULT: "0",
      md: "0",
      lg: "0",
      xl: "0",
      "2xl": "0",
      "3xl": "0",
      full: "0",
    },
    extend: {
      colors: {
        accent: "#2f7d4f",
        "accent-soft": "#8fc6a6",
        "accent-hover": "#3f9a63",
        "font-white": "#FFFFFF",
        "state-red": "#EF4444",
        "state-amber": "#F59E0B",
        "state-green": "#65BA7E",
      },
      spacing: {
        control: "38px",
      },
      maxWidth: {
        viewport: "100vw",
      },
      maxHeight: {
        dialog: "85vh",
      },
      width: {
        dialog: "min(52rem, 92vw)",
      },
      fontSize: {
        badge: "10px",
      },
    },
  },
  plugins: [],
};
