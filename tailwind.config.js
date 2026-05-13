module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  theme: {
    extend: {
      colors: {
        primary: "#3B82F6",
        secondary: "#10B981",
        danger: "#EF4444",
        warning: "#F59E0B",
        info: "#0EA5E9",
        dark: "#1F2937",
        light: "#F9FAFB",
      },
      spacing: {
        128: "32rem",
      },
    },
  },
  plugins: [],
};
