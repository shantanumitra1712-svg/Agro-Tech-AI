import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Bot, CloudSun, Droplets, Leaf, MapPin, Sprout } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import PageHeader from "../components/PageHeader.jsx";
import Notice from "../components/Notice.jsx";
import { getWeather } from "../lib/api.js";

function readPlace() {
  try { return JSON.parse(localStorage.getItem("agrotech-place") || "null"); } catch { return null; }
}

export default function DashboardPage() {
  const [place] = useState(readPlace);
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!place) return;
    getWeather(place).then(setWeather).catch((requestError) => setError(requestError.message));
  }, [place]);

  const chartData = weather?.daily?.time?.slice(0, 5).map((day, index) => ({
    day: new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { weekday: "short" }),
    high: weather.daily.temperature_2m_max[index],
    low: weather.daily.temperature_2m_min[index],
  })) || [];

  return (
    <>
      <PageHeader eyebrow="YOUR FARM AT A GLANCE" title="Good day, farmer." description="A clear starting point for today's field decisions." />
      <div className="welcome-strip">
        <div className="welcome-icon"><Sprout size={22} /></div>
        <div><strong>Let’s get to know your field.</strong><p>Search your area for a live forecast, then use it to inform your irrigation check.</p></div>
        <Link to="/app/weather" className="button button-dark">Set up location <ArrowRight size={17} /></Link>
      </div>
      {error && <Notice kind="error">{error}</Notice>}
      <section className="dashboard-grid">
        <article className="card dashboard-weather">
          <div className="card-heading"><div><p className="eyebrow">LOCAL WEATHER</p><h2>{place?.name || "Your location"}</h2></div><span className="soft-icon"><CloudSun size={21} /></span></div>
          {weather ? (
            <div className="weather-preview">
              <div className="temperature">{Math.round(weather.current.temperature_2m)}<sup>°</sup><small>{weather.current_units.temperature_2m}</small></div>
              <div className="weather-facts"><span><b>{weather.current.relative_humidity_2m}%</b> humidity</span><span><b>{weather.current.precipitation} mm</b> precipitation</span><span><b>{weather.current.wind_speed_10m} km/h</b> wind</span></div>
              <div className="mini-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData}><defs><linearGradient id="dashboardFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#83ae62" stopOpacity={0.28} /><stop offset="100%" stopColor="#83ae62" stopOpacity={0.02} /></linearGradient></defs><XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#829085" }} /><Tooltip /><Area type="monotone" dataKey="high" stroke="#659b4b" fill="url(#dashboardFill)" strokeWidth={2} /></AreaChart></ResponsiveContainer></div>
            </div>
          ) : <div className="empty-weather"><CloudSun size={32} /><p>{place ? "Loading your local forecast…" : "Choose a location to see the forecast here."}</p></div>}
          <Link to="/app/weather" className="card-link">View weather <ArrowRight size={16} /></Link>
        </article>
        <article className="card dashboard-action-card">
          <span className="soft-icon"><Droplets size={21} /></span><p className="eyebrow">FIELD DECISION</p><h2>When should I water?</h2>
          <p>Combine your own soil check with the forecast. We never guess a sensor reading.</p>
          <Link to="/app/irrigation" className="button button-outline">Check irrigation <ArrowRight size={16} /></Link>
        </article>
        <article className="card assistant-promo">
          <div className="assistant-promo-icon"><Bot size={23} /></div><div><p className="eyebrow">LOCAL FARMING ASSISTANT</p><h2>Have a question about your crop?</h2><p>Ask a practical question. If Ollama is installed, answers run on your computer.</p><Link to="/app/assistant" className="text-link">Ask the assistant <ArrowRight size={16} /></Link></div>
        </article>
      </section>
      <section className="dashboard-note"><span className="note-icon"><Leaf size={18} /></span><p><strong>A note on recommendations</strong><br />Tools here are early decision support. Your local knowledge and conditions always come first.</p><span className="note-location"><MapPin size={15} />{place?.name || "Location not set"}</span></section>
    </>
  );
}
