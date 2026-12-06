const $ = (selector) => document.querySelector(selector);

const state = {
  unit: "C",
  place: null,
  weather: null,
};

const weatherCodes = {
  0: { label: "Clear sky", icon: "☀" },
  1: { label: "Mainly clear", icon: "🌤" },
  2: { label: "Partly cloudy", icon: "⛅" },
  3: { label: "Overcast", icon: "☁" },
  45: { label: "Foggy", icon: "🌫" },
  48: { label: "Icy fog", icon: "🌫" },
  51: { label: "Light drizzle", icon: "🌦" },
  53: { label: "Drizzle", icon: "🌦" },
  55: { label: "Heavy drizzle", icon: "🌧" },
  56: { label: "Freezing drizzle", icon: "🌧" },
  57: { label: "Freezing drizzle", icon: "🌧" },
  61: { label: "Light rain", icon: "🌦" },
  63: { label: "Rain", icon: "🌧" },
  65: { label: "Heavy rain", icon: "🌧" },
  66: { label: "Freezing rain", icon: "🌧" },
  67: { label: "Freezing rain", icon: "🌧" },
  71: { label: "Light snow", icon: "🌨" },
  73: { label: "Snow", icon: "🌨" },
  75: { label: "Heavy snow", icon: "❄" },
  77: { label: "Snow grains", icon: "❄" },
  80: { label: "Rain showers", icon: "🌦" },
  81: { label: "Rain showers", icon: "🌧" },
  82: { label: "Heavy showers", icon: "🌧" },
  85: { label: "Snow showers", icon: "🌨" },
  86: { label: "Snow showers", icon: "❄" },
  95: { label: "Thunderstorm", icon: "⛈" },
  96: { label: "Thunderstorm", icon: "⛈" },
  99: { label: "Thunderstorm", icon: "⛈" },
};

function infoFor(code) {
  return weatherCodes[Number(code)] || { label: "Conditions unavailable", icon: "☀" };
}

function toUnit(celsius) {
  if (celsius === null || celsius === undefined || Number.isNaN(celsius)) return null;
  return state.unit === "C" ? Math.round(celsius) : Math.round((celsius * 9) / 5 + 32);
}

function fmtTemp(celsius) {
  const v = toUnit(celsius);
  return v === null ? "--" : `${v}°`;
}

function fmtClock(isoString) {
  if (!isoString) return "--:--";
  // Open-Meteo returns local-time ISO strings (e.g. 2026-06-12T05:42) when timezone=auto.
  // Extract directly to avoid browser-timezone misinterpretation.
  const m = String(isoString).match(/T(\d{2}):(\d{2})/);
  if (m) return `${m[1]}:${m[2]}`;
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "--:--";
  return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(date);
}

function fmtDateLabel(timeZone) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone,
  }).format(new Date());
}

function dayParts(isoDate) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  return {
    day: new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "UTC" }).format(date).toUpperCase(),
    date: new Intl.DateTimeFormat("en-GB", { day: "2-digit", timeZone: "UTC" }).format(date),
  };
}

function windDirection(degrees) {
  if (degrees === null || degrees === undefined || Number.isNaN(degrees)) return "—";
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(degrees / 45) % 8];
}

function humidityNote(value) {
  if (value == null) return "--";
  if (value < 30) return "Dry air";
  if (value < 60) return "Comfortable";
  if (value < 80) return "A bit humid";
  return "Very humid";
}

function visibilityNote(km) {
  if (km == null) return "--";
  if (km >= 10) return "Crystal clear";
  if (km >= 5) return "Good visibility";
  if (km >= 2) return "Hazy";
  return "Low visibility";
}

function setStatus(message, isError = false) {
  $("#searchHint").textContent = message;
  $("#searchHint").classList.toggle("error", isError);
}

function setLoading(loading) {
  document.body.classList.toggle("loading", loading);
  $("#locationButton").disabled = loading;
}

function render() {
  const { place, weather } = state;
  if (!place || !weather) return;

  const current = weather.current;
  const daily = weather.daily;
  const info = infoFor(current.weather_code);
  const tz = weather.timezone;

  $("#cityName").textContent = place.name;
  const sub = [place.admin1, place.country].filter(Boolean).join(", ");
  $("#locationSub").textContent = sub || " ";
  $("#temperature").textContent = toUnit(current.temperature_2m) ?? "--";
  $("#unitLabel").textContent = state.unit;
  $("#condition").textContent = info.label;
  $("#currentGlyph").textContent = info.icon;
  $("#highTemp").textContent = fmtTemp(daily.temperature_2m_max[0]);
  $("#lowTemp").textContent = fmtTemp(daily.temperature_2m_min[0]);

  const updated = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: tz,
  }).format(new Date(current.time));
  $("#updatedLabel").textContent = `Updated ${updated} (${tz.replace(/_/g, " ")})`;

  $("#dateLabel").textContent = fmtDateLabel(tz);

  $("#sunriseValue").textContent = fmtClock(daily.sunrise[0]);
  $("#sunsetValue").textContent = fmtClock(daily.sunset[0]);
  updateSunProgress(daily.sunrise[0], daily.sunset[0]);

  const humidity = current.relative_humidity_2m;
  $("#humidityValue").textContent = humidity ?? "--";
  $("#humidityNote").textContent = humidityNote(humidity);

  const wind = current.wind_speed_10m;
  $("#windValue").textContent = wind == null ? "--" : Math.round(wind);
  $("#windNote").textContent = `From the ${windDirection(current.wind_direction_10m)}`;

  const visKm = current.visibility == null ? null : current.visibility / 1000;
  $("#visibilityValue").textContent = visKm == null ? "--" : visKm.toFixed(1).replace(/\.0$/, "");
  $("#visibilityNote").textContent = visibilityNote(visKm);

  $("#forecastGrid").innerHTML = daily.time
    .slice(0, 7)
    .map((date, i) => {
      const d = dayParts(date);
      const icon = infoFor(daily.weather_code[i]).icon;
      const high = fmtTemp(daily.temperature_2m_max[i]);
      const low = fmtTemp(daily.temperature_2m_min[i]);
      return `
        <article class="forecast-day">
          <h3>${d.day} <span class="small-date">${d.date}</span></h3>
          <div class="forecast-icon" aria-hidden="true">${icon}</div>
          <div class="forecast-temps"><span>${high}</span><span>${low}</span></div>
        </article>`;
    })
    .join("");

  document.querySelectorAll("[data-unit]").forEach((btn) => {
    btn.classList.toggle("selected", btn.dataset.unit === state.unit);
  });
}

function updateSunProgress(sunriseIso, sunsetIso) {
  const bar = $("#sunProgress");
  if (!sunriseIso || !sunsetIso) {
    bar.style.width = "0%";
    return;
  }
  const start = new Date(sunriseIso).getTime();
  const end = new Date(sunsetIso).getTime();
  const now = Date.now();
  const pct = Math.max(0, Math.min(100, ((now - start) / (end - start)) * 100));
  bar.style.width = `${pct}%`;
}

async function fetchWeather(place) {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.search = new URLSearchParams({
    latitude: place.latitude,
    longitude: place.longitude,
    current: "temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m,visibility",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset",
    timezone: "auto",
    forecast_days: "7",
  }).toString();

  const res = await fetch(url);
  if (!res.ok) throw new Error("Weather service unavailable. Please try again.");
  const data = await res.json();
  if (!data.current || !data.daily) throw new Error("Weather data was incomplete.");
  return data;
}

async function searchCity(query) {
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.search = new URLSearchParams({
    name: query,
    count: "1",
    language: "en",
    format: "json",
  }).toString();
  const res = await fetch(url);
  if (!res.ok) throw new Error("Could not search for that city right now.");
  const data = await res.json();
  if (!data.results || data.results.length === 0) {
    throw new Error(`No city found for "${query}". Try a different name.`);
  }
  return data.results[0];
}

async function loadPlace(place, statusMessage) {
  setLoading(true);
  setStatus("Loading weather...");
  try {
    const weather = await fetchWeather(place);
    state.place = {
      name: place.name,
      admin1: place.admin1 || "",
      country: place.country || "",
      latitude: place.latitude,
      longitude: place.longitude,
    };
    state.weather = weather;
    render();
    setStatus(statusMessage || `Showing live weather for ${state.place.name}.`);
  } catch (err) {
    setStatus(err.message || "Something went wrong while loading weather.", true);
  } finally {
    setLoading(false);
  }
}

async function handleSearch(event) {
  event.preventDefault();
  const query = $("#cityInput").value.trim();
  if (!query) {
    setStatus("Type a city name to search.", true);
    $("#cityInput").focus();
    return;
  }
  setLoading(true);
  setStatus(`Searching for "${query}"...`);
  try {
    const place = await searchCity(query);
    $("#cityInput").value = "";
    await loadPlace(place);
  } catch (err) {
    setStatus(err.message || "Search failed.", true);
    setLoading(false);
  }
}

function handleLocation() {
  if (!navigator.geolocation) {
    setStatus("Geolocation is not supported by your browser.", true);
    return;
  }
  setStatus("Getting your location...");
  setLoading(true);
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const place = {
        name: "Your location",
        admin1: "",
        country: `${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)}`,
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      };
      await loadPlace(place, "Showing weather for your current location.");
    },
    (err) => {
      const messages = {
        1: "Location permission was denied.",
        2: "Your location could not be determined.",
        3: "Location request timed out.",
      };
      setStatus(messages[err.code] || "Could not get your location.", true);
      setLoading(false);
    },
    { timeout: 10000, maximumAge: 300000 }
  );
}

function init() {
  $("#searchForm").addEventListener("submit", handleSearch);
  $("#locationButton").addEventListener("click", handleLocation);
  $("#themeButton").addEventListener("click", () => document.body.classList.toggle("quiet"));
  document.querySelectorAll("[data-unit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.unit = btn.dataset.unit;
      render();
    });
  });

  // Default city on load (real data)
  loadPlace({ name: "Copenhagen", admin1: "Capital Region", country: "Denmark", latitude: 55.6761, longitude: 12.5683 });
}

init();


