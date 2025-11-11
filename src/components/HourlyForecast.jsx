// components/HourlyForecast.jsx

import React from "react";
import { getWeatherIcon } from "../utils/weatherUtils";

const HourlyForecast = ({ hourlyData, count = 8, selectedDayIndex = 0 }) => {
  if (!hourlyData || !hourlyData.time || hourlyData.time.length === 0) {
    return null;
  }

  if (!hourlyData.temperature_2m || !hourlyData.weathercode) {
    console.error("Hourly data is missing required arrays.");
    return null;
  }

  // --- INDEX FINDING LOGIC ---
  let startIndex;

  if (selectedDayIndex === 0) {
    const now = new Date();
    const nextHourIndex = hourlyData.time.findIndex(
      (timeStr) => new Date(timeStr) > now
    );
    startIndex = nextHourIndex > 0 ? nextHourIndex - 1 : 0;
  } else {
    const hoursInDay = 24;
    startIndex = selectedDayIndex * hoursInDay;

    if (startIndex >= hourlyData.time.length) {
      return (
        <div className="hourly-forecast-container">
          No data available for this day.
        </div>
      );
    }
  }

  const start = startIndex;
  const sliceStart = start + 1;
  const sliceEnd = sliceStart + count;

  const forecastHours = hourlyData.time.slice(sliceStart, sliceEnd);
  const forecastTemps = hourlyData.temperature_2m.slice(sliceStart, sliceEnd);
  const forecastCodes = hourlyData.weathercode.slice(sliceStart, sliceEnd);

  return (
    <div className="hourly-forecast-container">
      {forecastHours.length === 0 && (
        <p>No hourly data available for this range.</p>
      )}

      {forecastHours.map((timeStr, index) => {
        const hourTemp = forecastTemps[index];
        const weatherCode = forecastCodes[index];

        if (hourTemp === undefined) return null;

        const date = new Date(timeStr);
        // FINAL: Use 12-hour format with AM/PM (e.g., 3 PM, 10 AM)
        const displayTime = date
          .toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
          })
          .replace(":00", ""); // Remove ':00' for a cleaner look

        const iconSource = getWeatherIcon(weatherCode);

        return (
          <div key={timeStr} className="hourly-item">
            {/* Grouping Icon and Time */}
            <span className="icon-time-group">
              <span className="icon">
                {iconSource.startsWith("/") ? (
                  <img src={iconSource} alt="Weather Icon" />
                ) : (
                  iconSource
                )}
              </span>
              <span className="time">{displayTime}</span>
            </span>
            <span className="temperature">{Math.round(hourTemp)}°</span>
          </div>
        );
      })}
    </div>
  );
};

export default HourlyForecast;
