// components/DailyForecast.jsx

import React from "react";
import { getWeatherIcon } from "../utils/weatherUtils";

const DailyForecast = ({ dailyData }) => {
  if (!dailyData || !dailyData.time) return null;

  // Show the next 7 days (including today)
  const forecastDays = dailyData.time.slice(0, 7);

  return (
    <div className="daily-forecast-container">
      <div className="daily-forecast-title">Daily Forecast</div>

      {/* Wrapper to hold all the cards in a row */}
      <div className="daily-cards-wrapper">
        {forecastDays.map((dayTime, index) => {
          const date = new Date(dayTime);
          // FINAL: Use short day names (Tue, Wed, Thu, etc.)
          const dayOfWeek = date.toLocaleDateString("en-US", {
            weekday: "short",
          });
          const maxTemp = Math.round(dailyData.temperature_2m_max[index]);
          const minTemp = Math.round(dailyData.temperature_2m_min[index]);
          const weatherCode = dailyData.weathercode[index];

          const iconSource = getWeatherIcon(weatherCode);

          return (
            // Individual Card Structure
            <div key={dayTime} className="daily-card">
              <span className="day">{dayOfWeek}</span>
              <span className="icon">
                {iconSource.startsWith("/") ? (
                  <img src={iconSource} alt="Weather Icon" />
                ) : (
                  iconSource
                )}
              </span>
              <div className="temp-range">
                <span className="temp-max">{maxTemp}°</span>
                <span className="temp-min">{minTemp}°</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DailyForecast;
