// ==========================================================
// Weather Dashboard
// Uses the free Open-Meteo APIs (no API key needed)
// ==========================================================

const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";
const MAX_RECENT = 5;

// WMO weather codes -> description + Bootstrap icon
const WEATHER_CODES = {
  0: { label: "Clear sky", icon: "bi-sun" },
  1: { label: "Mainly clear", icon: "bi-sun" },
  2: { label: "Partly cloudy", icon: "bi-cloud-sun" },
  3: { label: "Overcast", icon: "bi-clouds" },
  45: { label: "Fog", icon: "bi-cloud-fog2" },
  48: { label: "Freezing fog", icon: "bi-cloud-fog2" },
  51: { label: "Light drizzle", icon: "bi-cloud-drizzle" },
  53: { label: "Drizzle", icon: "bi-cloud-drizzle" },
  55: { label: "Heavy drizzle", icon: "bi-cloud-drizzle" },
  56: { label: "Freezing drizzle", icon: "bi-cloud-sleet" },
  57: { label: "Freezing drizzle", icon: "bi-cloud-sleet" },
  61: { label: "Light rain", icon: "bi-cloud-rain" },
  63: { label: "Rain", icon: "bi-cloud-rain" },
  65: { label: "Heavy rain", icon: "bi-cloud-rain-heavy" },
  66: { label: "Freezing rain", icon: "bi-cloud-sleet" },
  67: { label: "Freezing rain", icon: "bi-cloud-sleet" },
  71: { label: "Light snow", icon: "bi-cloud-snow" },
  73: { label: "Snow", icon: "bi-cloud-snow" },
  75: { label: "Heavy snow", icon: "bi-snow" },
  77: { label: "Snow grains", icon: "bi-snow" },
  80: { label: "Rain showers", icon: "bi-cloud-rain" },
  81: { label: "Rain showers", icon: "bi-cloud-rain" },
  82: { label: "Violent rain showers", icon: "bi-cloud-rain-heavy" },
  85: { label: "Snow showers", icon: "bi-cloud-snow" },
  86: { label: "Heavy snow showers", icon: "bi-cloud-snow" },
  95: { label: "Thunderstorm", icon: "bi-cloud-lightning-rain" },
  96: { label: "Thunderstorm with hail", icon: "bi-cloud-hail" },
  99: { label: "Thunderstorm with hail", icon: "bi-cloud-hail" },
};

// App state
const state = {
  unit: "celsius",   // "celsius" or "fahrenheit"
  lastPlace: null,   // { name, latitude, longitude }
};

// Grab all the elements we need once
const els = {
  form: document.getElementById("searchForm"),
  input: document.getElementById("cityInput"),
  locationBtn: document.getElementById("locationBtn"),
  unitToggle: document.getElementById("unitToggle"),
  themeToggle: document.getElementById("themeToggle"),
  recent: document.getElementById("recentSearches"),
  message: document.getElementById("message"),
  loader: document.getElementById("loader"),
  section: document.getElementById("weatherSection"),
  cityName: document.getElementById("cityName"),
  currentDate: document.getElementById("currentDate"),
  currentIcon: document.getElementById("currentIcon"),
  currentTemp: document.getElementById("currentTemp"),
  currentDesc: document.getElementById("currentDesc"),
  feelsLike: document.getElementById("feelsLike"),
  humidity: document.getElementById("humidity"),
  wind: document.getElementById("wind"),
  highLow: document.getElementById("highLow"),
  forecast: document.getElementById("forecast"),
};

// ---------- localStorage helpers (wrapped in try/catch) ----------

function loadFromStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage unavailable (e.g. private mode) - the app still works without it
  }
}

// ---------- API calls ----------

// Turn a city name into coordinates
async function findCity(name) {
  const url = `${GEO_URL}?name=${encodeURIComponent(name)}&count=1&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Could not reach the location service. Please try again.");

  const data = await res.json();
  if (!data.results || data.results.length === 0) {
    throw new Error(`No city found named "${name}". Check the spelling and try again.`);
  }

  const city = data.results[0];
  return {
    name: [city.name, city.admin1, city.country].filter(Boolean).join(", "),
    shortName: city.name,
    latitude: city.latitude,
    longitude: city.longitude,
  };
}

// Get current weather + daily forecast for coordinates
async function getWeather(latitude, longitude) {
  const params = new URLSearchParams({
    latitude,
    longitude,
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    timezone: "auto",
    forecast_days: 6, // today + next 5 days
    temperature_unit: state.unit,
    wind_speed_unit: state.unit === "celsius" ? "kmh" : "mph",
  });

  const res = await fetch(`${WEATHER_URL}?${params}`);
  if (!res.ok) throw new Error("Could not load weather data. Please try again.");
  return res.json();
}

// ---------- UI helpers ----------

function showLoader(show) {
  els.loader.classList.toggle("d-none", !show);
  if (show) els.section.classList.add("d-none");
}

function showMessage(text, type = "danger") {
  els.message.textContent = text;
  els.message.className = `alert alert-${type}`;
}

function hideMessage() {
  els.message.className = "alert d-none";
}

function getWeatherInfo(code) {
  return WEATHER_CODES[code] || { label: "Unknown", icon: "bi-question-circle" };
}

function tempSymbol() {
  return state.unit === "celsius" ? "°C" : "°F";
}

// "2026-11-29" -> Date at local midnight (avoids timezone shifting the day)
function parseDay(dateString) {
  return new Date(`${dateString}T00:00:00`);
}

// ---------- Rendering ----------

function renderCurrent(place, data) {
  const current = data.current;
  const info = getWeatherInfo(current.weather_code);
  const symbol = tempSymbol();
  const windUnit = state.unit === "celsius" ? "km/h" : "mph";

  els.cityName.textContent = place.name;
  els.currentDate.textContent = new Date().toLocaleDateString("en-IN", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });
  els.currentIcon.className = `bi ${info.icon} weather-icon-lg`;
  els.currentTemp.textContent = `${Math.round(current.temperature_2m)}${symbol}`;
  els.currentDesc.textContent = info.label;
  els.feelsLike.textContent = `${Math.round(current.apparent_temperature)}${symbol}`;
  els.humidity.textContent = `${current.relative_humidity_2m}%`;
  els.wind.textContent = `${Math.round(current.wind_speed_10m)} ${windUnit}`;
  els.highLow.textContent =
    `${Math.round(data.daily.temperature_2m_max[0])}° / ${Math.round(data.daily.temperature_2m_min[0])}°`;
}

function renderForecast(data) {
  const daily = data.daily;
  els.forecast.innerHTML = "";

  // Index 0 is today, so start at 1 for the next 5 days
  for (let i = 1; i < daily.time.length; i++) {
    const info = getWeatherInfo(daily.weather_code[i]);
    const dayName = parseDay(daily.time[i]).toLocaleDateString("en-IN", { weekday: "short" });
    const rainChance = daily.precipitation_probability_max[i];

    const col = document.createElement("div");
    col.className = "col";
    col.innerHTML = `
      <div class="card forecast-card shadow-sm h-100">
        <div class="card-body">
          <div class="fw-semibold mb-2">${dayName}</div>
          <i class="bi ${info.icon}"></i>
          <div class="small text-body-secondary my-2">${info.label}</div>
          <div>
            <span class="fw-bold">${Math.round(daily.temperature_2m_max[i])}°</span>
            <span class="text-body-secondary"> / ${Math.round(daily.temperature_2m_min[i])}°</span>
          </div>
          ${rainChance != null
            ? `<div class="small text-primary mt-1"><i class="bi bi-umbrella fs-6"></i> ${rainChance}%</div>`
            : ""}
        </div>
      </div>`;
    els.forecast.appendChild(col);
  }
}

function renderRecentSearches() {
  const recent = loadFromStorage("recentSearches", []);
  els.recent.innerHTML = "";

  recent.forEach((city) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-sm btn-outline-secondary recent-btn";
    btn.innerHTML = `<i class="bi bi-clock-history"></i> `;
    btn.append(city); // append as text so user input is never treated as HTML
    btn.addEventListener("click", () => searchCity(city));
    els.recent.appendChild(btn);
  });
}

function addRecentSearch(city) {
  let recent = loadFromStorage("recentSearches", []);
  recent = recent.filter((c) => c.toLowerCase() !== city.toLowerCase());
  recent.unshift(city);
  saveToStorage("recentSearches", recent.slice(0, MAX_RECENT));
  renderRecentSearches();
}

// ---------- Main flows ----------

// Load and display weather for a place we already have coordinates for
async function showWeather(place) {
  hideMessage();
  showLoader(true);
  try {
    const data = await getWeather(place.latitude, place.longitude);
    state.lastPlace = place;
    saveToStorage("lastPlace", place);
    renderCurrent(place, data);
    renderForecast(data);
    els.section.classList.remove("d-none");
  } catch (err) {
    showMessage(err.message);
  } finally {
    showLoader(false);
    if (state.lastPlace) els.section.classList.remove("d-none");
  }
}

async function searchCity(name) {
  const query = name.trim();
  if (!query) return;

  hideMessage();
  showLoader(true);
  try {
    const place = await findCity(query);
    addRecentSearch(place.shortName);
    await showWeather(place);
    els.input.value = "";
  } catch (err) {
    showLoader(false);
    showMessage(err.message);
  }
}

function useMyLocation() {
  if (!navigator.geolocation) {
    showMessage("Your browser does not support location access.", "warning");
    return;
  }

  showLoader(true);
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      showWeather({
        name: "Your location",
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
    },
    () => {
      showLoader(false);
      showMessage("Location access was denied. Please search for a city instead.", "warning");
    }
  );
}

// ---------- Units and theme ----------

function updateUnitButton() {
  els.unitToggle.textContent = state.unit === "celsius" ? "Show °F" : "Show °C";
}

function toggleUnit() {
  state.unit = state.unit === "celsius" ? "fahrenheit" : "celsius";
  saveToStorage("unit", state.unit);
  updateUnitButton();
  if (state.lastPlace) showWeather(state.lastPlace); // reload in the new unit
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-bs-theme", theme);
  els.themeToggle.innerHTML = theme === "dark"
    ? '<i class="bi bi-sun"></i>'
    : '<i class="bi bi-moon-stars"></i>';
}

function toggleTheme() {
  const current = document.documentElement.getAttribute("data-bs-theme");
  const next = current === "dark" ? "light" : "dark";
  applyTheme(next);
  saveToStorage("theme", next);
}

// ---------- Event listeners ----------

els.form.addEventListener("submit", (e) => {
  e.preventDefault();
  searchCity(els.input.value);
});
els.locationBtn.addEventListener("click", useMyLocation);
els.unitToggle.addEventListener("click", toggleUnit);
els.themeToggle.addEventListener("click", toggleTheme);

// ---------- Start the app ----------

function init() {
  state.unit = loadFromStorage("unit", "celsius");
  updateUnitButton();
  applyTheme(loadFromStorage("theme", "light"));
  renderRecentSearches();

  const lastPlace = loadFromStorage("lastPlace", null);
  if (lastPlace) {
    showWeather(lastPlace);
  } else {
    showMessage("Search for a city or use your location to see the weather.", "info");
  }
}

init();