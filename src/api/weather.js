/**
 * Fetches the coordinates and display name for a given city.
 * @param {string} cityName - The name of the city to search for.
 * @returns {object} {lat, lon, displayName, timezone}
 */
export const fetchLocation = async (cityName) => {
  const url = `https://geocoding-api.open-meteo.com/v1/search?
    name=${encodeURIComponent(cityName)}&
    count=1&
    language=en&
    format=json`;

  const res = await fetch(url.replace(/\s/g, ""));

  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }

  const data = await res.json();

  if (data.results && data.results.length > 0) {
    const { latitude, longitude, name, country, timezone } = data.results[0];
    return {
      lat: latitude,
      lon: longitude,
      displayName: `${name}, ${country}`,
      timezone: timezone, // crucial for accurate weather time
    };
  }

  throw new Error("Location not found.");
};

/**
 * Fetches detailed weather data using coordinates and specified unit.
 * @param {number} lat - Latitude.
 * @param {number} lon - Longitude.
 * @param {string} timezone - The timezone of the location.
 * @param {string} tempUnit - 'celsius' or 'fahrenheit'.
 * @returns {object} Weather data object.
 */
export const fetchWeather = async (
  lat,
  lon,
  timezone = "auto",
  tempUnit = "celsius"
) => {
  const url = `https://api.open-meteo.com/v1/forecast?
    latitude=${lat}&
    longitude=${lon}&
    current_weather=true&
    hourly=temperature_2m,relative_humidity_2m,precipitation,weathercode,apparent_temperature&
    daily=temperature_2m_max,temperature_2m_min,weathercode&
    timezone=${timezone}&
    wind_speed_unit=kmh&
    precipitation_unit=mm&
    temperature_unit=${tempUnit}`; // Uses tempUnit parameter

  const res = await fetch(url.replace(/\s/g, ""));

  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }

  const data = await res.json();
  return data;
};
