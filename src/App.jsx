// App.jsx
import React, { useState, useEffect } from "react";
import { fetchWeather, fetchLocation } from "./api/weather";
import HourlyForecast from "./components/HourlyForecast";
import DailyForecast from "./components/DailyForecast";
import { getWeatherIcon } from "./utils/weatherUtils";

function App() {
  const [unit, setUnit] = useState("celsius");
  const [isUnitsDropdownOpen, setIsUnitsDropdownOpen] = useState(false);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [isDayDropdownOpen, setIsDayDropdownOpen] = useState(false);

  const [weather, setWeather] = useState(null);
  const [searchInput, setSearchInput] = useState("Berlin, Germany");
  const [currentLocation, setCurrentLocation] = useState("Berlin, Germany");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const formattedDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const getUnitParam = (currentUnit) => {
    return currentUnit === "celsius" ? "celsius" : "fahrenheit";
  };

  // Helper to get full day names for the dropdown menu items
  const getDayLabel = (index) => {
    if (index === 0) return "Today";
    const date = new Date();
    date.setDate(date.getDate() + index);
    return date.toLocaleDateString("en-US", { weekday: "long" });
  };

  // Helper to get SHORT day name for the dropdown TOGGLE (e.g., 'Tue')
  const getDropdownToggleLabel = (index) => {
    if (index === 0) return "Today";
    const date = new Date();
    date.setDate(date.getDate() + index);
    // Use 'short' weekday format for the toggle display as seen in the image
    return date.toLocaleDateString("en-US", { weekday: "short" });
  };

  // Available days array (Today + 6 future days)
  const availableDays = Array.from({ length: 7 }, (_, i) => i);

  // --- Core function to handle the chained search ---
  const handleSearch = async (locationName, currentUnit = unit) => {
    if (!locationName) return;
    setLoading(true);
    setError(null);
    setWeather(null);

    try {
      const location = await fetchLocation(locationName);
      const unitParam = getUnitParam(currentUnit);
      const weatherData = await fetchWeather(
        location.lat,
        location.lon,
        location.timezone,
        unitParam
      );

      setWeather(weatherData);
      setCurrentLocation(location.displayName);
      setSelectedDayIndex(0); // Reset day index on new location search
    } catch (err) {
      console.error(err);
      setError("Could not find location or fetch weather data.");
    } finally {
      setLoading(false);
    }
  };

  // --- HANDLER FOR UNIT SELECTION (Triggers Re-fetch) ---
  const handleUnitSelect = (newUnit) => {
    if (newUnit !== unit) {
      setUnit(newUnit);
      handleSearch(currentLocation, newUnit);
    }
    setIsUnitsDropdownOpen(false);
  };

  // Initial load effect
  useEffect(() => {
    handleSearch(searchInput);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSearch(searchInput);
  };

  // --- Rendering Logic ---

  let content;
  if (loading) {
    content = <p>Loading...</p>;
  } else if (error) {
    content = <p className="error">Error: {error}</p>;
  } else if (weather) {
    const { current_weather, hourly, daily } = weather;

    const currentHourIndex = hourly.time.findIndex(
      (timeStr) => timeStr === current_weather.time
    );

    const index = currentHourIndex !== -1 ? currentHourIndex : 0;

    const currentTemp = current_weather.temperature;
    const feelsLike = hourly.apparent_temperature
      ? hourly.apparent_temperature[index]
      : "N/A";
    const humidity = hourly.relative_humidity_2m
      ? hourly.relative_humidity_2m[index]
      : "N/A";
    const windSpeed = current_weather.windspeed;
    const precipitation = hourly.precipitation
      ? hourly.precipitation[index]
      : "N/A";
    const currentWeatherCode = current_weather.weathercode;

    const unitSymbol = unit === "celsius" ? "C" : "F";
    const iconSource = getWeatherIcon(currentWeatherCode);

    content = (
      <div className="content-layout">
        {/* Left Side: Main Weather, Details, and Daily Forecast */}
        <div className="left-panel">
          {/* ☀️ Current Weather (Big Box) */}
          <div className="current-weather-box">
            {/* Left Column: Location Info */}
            <div className="location-info">
              <h2>{currentLocation}</h2>
              <p>{formattedDate}</p>
            </div>

            {/* Right Column: Icon and Temperature */}
            <div className="temp-display">
              <span className="icon">
                {/* RENDER IMAGE OR EMOJI */}
                {iconSource.startsWith("/") ? (
                  <img
                    src={iconSource}
                    alt="Weather Icon"
                    style={{ width: "120px", height: "120px" }}
                  />
                ) : (
                  iconSource
                )}
              </span>
              <span className="temperature">
                {Math.round(currentTemp)}°{unitSymbol}
              </span>
            </div>
          </div>

          {/* 📊 Details Section */}
          <div className="details-grid">
            <div className="detail-item">
              <p>Feels Like</p>
              <strong>{Math.round(feelsLike)}°</strong>
            </div>
            <div className="detail-item">
              <p>Humidity</p>
              <strong>{humidity}%</strong>
            </div>
            <div className="detail-item">
              <p>Wind</p>
              <strong>{windSpeed} km/h</strong>
            </div>
            <div className="detail-item">
              <p>Precipitation</p>
              <strong>{precipitation} mm</strong>
            </div>
          </div>

          <hr />

          {/* 📅 Daily Forecast Component */}
          <DailyForecast
            key={`${currentLocation}-${unit}-daily`}
            dailyData={daily}
          />
        </div>

        {/* Right Side: Hourly Forecast */}
        <div className="right-panel">
          {/* HOURLY HEADER */}
          <div className="hourly-header">
            <div className="hourly-forecast-title">Hourly forecast</div>

            {/* DAY DROPDOWN CONTROLS */}
            <div className="day-dropdown">
              <div
                className="day-toggle"
                onClick={() => setIsDayDropdownOpen(!isDayDropdownOpen)}
              >
                {/* Displays short day name + arrow */}
                {getDropdownToggleLabel(selectedDayIndex)} <span>🔽</span>
              </div>

              {isDayDropdownOpen && (
                <div className="day-menu">
                  {availableDays.map((index) => (
                    <div
                      key={index}
                      className={`day-option ${
                        selectedDayIndex === index ? "active" : ""
                      }`}
                      onClick={() => {
                        setSelectedDayIndex(index);
                        setIsDayDropdownOpen(false);
                      }}
                    >
                      {/* Dropdown menu items show the full day name for clarity */}
                      {getDayLabel(index)}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          {/* END OF HOURLY HEADER */}

          <HourlyForecast
            key={`${currentLocation}-${unit}-${selectedDayIndex}-hourly`}
            hourlyData={hourly}
            count={8}
            selectedDayIndex={selectedDayIndex}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="weather-app">
      {/* Search Header Area */}
      <header className="header">
        <img src="/assets/logo.svg" alt="logo" />
        {/* DROPDOWN STRUCTURE */}
        <div className="units-dropdown">
          <div
            className="units-toggle"
            onClick={() => setIsUnitsDropdownOpen(!isUnitsDropdownOpen)}
          >
            <span style={{ marginRight: "8px" }}>⚙️</span>Units 🔽
          </div>

          {isUnitsDropdownOpen && (
            <div className="units-menu">
              <div
                className={`units-option ${unit === "celsius" ? "active" : ""}`}
                onClick={() => handleUnitSelect("celsius")}
              >
                <span>°C</span> (Celsius)
              </div>
              <div
                className={`units-option ${
                  unit === "fahrenheit" ? "active" : ""
                }`}
                onClick={() => handleUnitSelect("fahrenheit")}
              >
                <span>°F</span> (Fahrenheit)
              </div>
            </div>
          )}
        </div>
      </header>

      {/* NEW SECTION: Title and Search Bar */}
      <div className="search-section">
        <h2 className="search-title">How's the sky looking today?</h2>

        {/* MOVED: Search Form is now separate */}
        <form onSubmit={handleSubmit} className="search-form">
          <input
            type="text"
            placeholder="Search for a place..."
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <button type="submit" disabled={loading}>
            Search
          </button>
        </form>
      </div>

      {/* Main Content Area */}
      <main>{content}</main>
    </div>
  );
}

export default App;
