// utils/weatherUtils.js

export const getWeatherIcon = (code) => {
  // Use the path relative to the public folder root (starts with /)

  // Clear sky (0)
  if (code === 0) return "/assets/icon-sunny.webp";

  // Mainly clear, partly cloudy, and overcast (1, 2, 3)
  if (code >= 1 && code <= 3) return "/assets/icon-partly-cloudy.webp";

  // Fog and depositing rime fog (45, 48)
  if (code >= 45 && code <= 48) return "/assets/icon-fog.webp";

  // Drizzle (Light, Moderate, Dense) (51, 53, 55)
  // Freezing Drizzle (56, 57)
  if (code >= 51 && code <= 57) return "/assets/icon-drizzle.webp";

  // Rain (Slight, Moderate, Heavy) (61, 63, 65)
  if (code >= 61 && code <= 65) return "/assets/icon-rain.webp";

  // Freezing Rain (Light, Heavy) (66, 67)
  if (code >= 66 && code <= 67) return "/assets/icon-sleet.webp"; // Using sleet icon for freezing rain

  // Snow (Slight, Moderate, Heavy) (71, 73, 75)
  if (code >= 71 && code <= 75) return "/assets/icon-snow.webp";

  // 🛑 FIX: Snow Grains (77)
  if (code === 77) return "/assets/icon-snow.webp";

  // 🛑 FIX: Rain Showers (Slight, Moderate, Violent) (80, 81, 82)
  if (code >= 80 && code <= 82) return "/assets/icon-rain.webp";

  // 🛑 FIX: Snow Showers/Sleet Showers (85, 86)
  if (code >= 85 && code <= 86) return "/assets/icon-sleet.webp";

  // Thunderstorm (with/without Hail) (95, 96, 99)
  // Note: 95 is slight or moderate, 96/99 are with slight/heavy hail
  if (code >= 95 && code <= 99) return "/assets/icon-thunderstorm.webp";

  // Fallback icon for any unhandled code (like 97, which is often a heavy thunderstorm without hail)
  return "/assets/icon-partly-cloudy.webp";
};
