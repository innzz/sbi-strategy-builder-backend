// import { darkThemeColors, updateColorScheme } from "@/helpers/theme_helpers";
const darkThemeColors = {
  bgColor: {
    100: "#1C1D28",
    200: "#242533",
  },
  borderColor: {
    200: "#3E3F50",
  },
  primary: {
    500: "#CFA9FFB2",
    600: "#CFA9FF",
  },
  textColor: {
    50: "#ffffff",
    100: "#FFFFFFB2",
    200: "#A2A2A5",
    500: "#222222",
  },
};

const updateColorScheme = (colors) => {
  Object.keys(colors).forEach((category) => {
    Object.keys(colors[category]).forEach((key) => {
      document.documentElement.style.setProperty(
        `--color-${category}-${key}`,
        colors[category][key]
      );
    });
  });
};

(function () {
  const match = document.cookie.match(/(?:^|;\s*)theme=([^;]*)/);
  const theme = match ? decodeURIComponent(match[1]) : null;
  if (theme === "dark") {
    window.theme = "dark";

    updateColorScheme(darkThemeColors);

    document.documentElement.style.backgroundColor = "#242533";
    const loaderSpans = document.querySelectorAll(".custom-loader span");
    document.getElementsByClassName("custom-loader")[0].style.backgroundColor =
      "white";
    loaderSpans.forEach((span) => {
      span.style.backgroundColor = "white";
    });
  }
})();
