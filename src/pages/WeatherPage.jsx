import { useEffect, useState } from "react";
import { CloudSun, Droplets, LoaderCircle, MapPin, Wind } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import LocationPicker from "../components/LocationPicker.jsx";
import Notice from "../components/Notice.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { getWeather } from "../lib/api.js";

function savedPlace() {
  try { return JSON.parse(localStorage.getItem("agrotech-place") || "null"); } catch { return null; }
}

const weatherLabel = (code) => {
  if (code === 0) return "Clear sky";
  if ([1, 2, 3].includes(code)) return "Partly cloudy";
  if ([45, 48].includes(code)) return "Fog";
  if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Rain";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "Snow";
  if ([95, 96, 99].includes(code)) return "Thunderstorm";
  return "Forecast";
};

export default function WeatherPage() {
  const [place, setPlace] = useState(savedPlace);
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!place) return;
    let active = true;
    setLoading(true);
    setError("");
    getWeather(place)
      .then((data) => { if (active) setWeather(data); })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [place]);

  function choosePlace(nextPlace) {
    setPlace(nextPlace);
    setWeather(null);
    localStorage.setItem("agrotech-place", JSON.stringify(nextPlace));
  }

  const forecast = weather?.daily?.time?.map((date, index) => ({
    date,
    day: new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { weekday: "short" }),
    high: weather.daily.temperature_2m_max[index],
    low: weather.daily.temperature_2m_min[index],
    rain: weather.daily.precipitation_probability_max[index],
    condition: weatherLabel(weather.daily.weather_code[index]),
  })) || [];

  return (
    <>
      <PageHeader eyebrow="WEATHER" title="Know your local forecast." description="Search a place to get current conditions and the seven-day outlook from Open-Meteo." />
      <section className="card weather-search-card">
        <div className="card-heading"><div><h2>Choose a location</h2><p>Search a city, district, or village. Results use OpenStreetMap.</p></div><span className="soft-icon"><MapPin size={20} /></span></div>
        <LocationPicker onSelect={choosePlace} selectedName={place?.name} />
        {place && <p className="selected-place"><MapPin size={15} /> Forecast for <strong>{place.displayName}</strong></p>}
      </section>
      {error && <Notice kind="error">{error}</Notice>}
      {loading && <div className="loading-panel"><LoaderCircle className="spin" size={22} /> Loading real forecast data…</div>}
      {!place && !loading && <div className="empty-state"><CloudSun size={36} /><h2>Your local weather, at a glance.</h2><p>Search for a place above. Device location is not required.</p></div>}
      {weather && !loading && (
        <>
          <section className="current-weather card">
            <div className="current-weather-main"><span className="weather-big-icon"><CloudSun size={38} /></span><div><p className="eyebrow">CURRENT CONDITIONS</p><h2>{Math.round(weather.current.temperature_2m)}° <span>{weatherLabel(weather.current.weather_code)}</span></h2><p>{place?.name} · Updated {new Date(weather.current.time).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</p></div></div>
            <div className="current-metrics">
              <div><Droplets size={18} /><span><strong>{weather.current.relative_humidity_2m}%</strong><small>Humidity</small></span></div>
              <div><CloudSun size={18} /><span><strong>{weather.current.precipitation} mm</strong><small>Precipitation</small></span></div>
              <div><Wind size={18} /><span><strong>{weather.current.wind_speed_10m} km/h</strong><small>Wind speed</small></span></div>
            </div>
          </section>
          <section className="card forecast-card">
            <div className="card-heading"><div><p className="eyebrow">NEXT 7 DAYS</p><h2>Plan around the weather</h2></div><span className="unit-label">Temperature · °C</span></div>
            <div className="forecast-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={forecast} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}><CartesianGrid vertical={false} stroke="#e9eee5" /><XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "#68756b", fontSize: 12 }} /><YAxis tickLine={false} axisLine={false} tick={{ fill: "#829085", fontSize: 11 }} /><Tooltip formatter={(value, name) => [`${value}°C`, name === "high" ? "High" : "Low"]} /><Bar dataKey="high" fill="#659b4b" radius={[5, 5, 0, 0]} /><Bar dataKey="low" fill="#d2e3bf" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div>
            <div className="forecast-list">
              {forecast.map((day) => <div className="forecast-row" key={day.date}><span className="forecast-day">{day.day}<small>{new Date(`${day.date}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</small></span><span>{day.condition}</span><span className="forecast-rain"><Droplets size={14} />{day.rain ?? "—"}%</span><span className="forecast-temp"><b>{Math.round(day.high)}°</b> / {Math.round(day.low)}°</span></div>)}
            </div>
            <p className="data-credit">Forecast source: Open-Meteo. Weather conditions can change; confirm locally.</p>
          </section>
        </>
      )}
    </>
  );
}
