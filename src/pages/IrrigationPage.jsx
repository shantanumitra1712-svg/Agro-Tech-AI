import { useState } from "react";
import { Droplets, LoaderCircle, ShieldAlert, Sparkles } from "lucide-react";
import LocationPicker from "../components/LocationPicker.jsx";
import Notice from "../components/Notice.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { api, getWeather } from "../lib/api.js";

const initialForm = {
  crop: "",
  growthStage: "",
  soilMoisture: "",
  soilType: "",
  irrigationMethod: "",
};

const statusNames = {
  avoid: "Avoid adding water for now",
  wait: "Wait and reassess",
  consider: "Consider a field check",
  check: "More information needed",
};

export default function IrrigationPage() {
  const [form, setForm] = useState(initialForm);
  const [place, setPlace] = useState(null);
  const [rainProbability, setRainProbability] = useState(null);
  const [forecastMessage, setForecastMessage] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loadingForecast, setLoadingForecast] = useState(false);
  const [loading, setLoading] = useState(false);

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setResult(null);
  }

  async function choosePlace(nextPlace) {
    setPlace(nextPlace);
    setRainProbability(null);
    setForecastMessage("");
    setResult(null);
    setLoadingForecast(true);
    try {
      const forecast = await getWeather(nextPlace);
      const probability = forecast.daily?.precipitation_probability_max?.[0];
      setRainProbability(Number.isFinite(probability) ? probability : null);
      setForecastMessage(Number.isFinite(probability)
        ? `Today's forecast rain probability: ${probability}% (Open-Meteo).`
        : "Forecast available, but rainfall probability is not reported for this location.");
    } catch (requestError) {
      setForecastMessage(`Could not load forecast: ${requestError.message}`);
    } finally {
      setLoadingForecast(false);
    }
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const data = await api("/irrigation", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          location: place?.displayName || "",
          soilMoisture: form.soilMoisture,
          rainProbability,
        }),
      });
      setResult(data);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <PageHeader eyebrow="SMART IRRIGATION" title="Check before you water." description="Combine your field observations with the local rain forecast. This is decision support, not an irrigation prescription." />
      <div className="irrigation-layout">
        <form className="card irrigation-form" onSubmit={submit}>
          <div className="card-heading"><div><p className="eyebrow">FIELD DETAILS</p><h2>Tell us about your crop</h2></div><span className="soft-icon"><Droplets size={20} /></span></div>
          <div className="form-grid">
            <label>Crop <select name="crop" value={form.crop} onChange={update} required><option value="">Choose a crop</option><option>Rice</option><option>Wheat</option><option>Maize</option><option>Tomato</option><option>Cotton</option><option>Other</option></select></label>
            <label>Growth stage <select name="growthStage" value={form.growthStage} onChange={update} required><option value="">Choose a stage</option><option>Establishment</option><option>Vegetative</option><option>Flowering</option><option>Fruit or grain development</option><option>Maturity</option><option>Other</option></select></label>
          </div>
          <fieldset className="field-group">
            <legend>Field location</legend>
            <LocationPicker onSelect={choosePlace} selectedName={place?.name} />
            {place && <p className="selected-place"><strong>{place.displayName}</strong></p>}
            {loadingForecast && <p className="forecast-note"><LoaderCircle className="spin" size={15} /> Checking local forecast…</p>}
            {!loadingForecast && forecastMessage && <p className="forecast-note">{forecastMessage}</p>}
          </fieldset>
          <label className="field-label" htmlFor="soil-moisture">Soil moisture (%) <span className="optional">manual input</span></label>
          <input id="soil-moisture" name="soilMoisture" type="number" min="0" max="100" step="1" value={form.soilMoisture} onChange={update} placeholder="Leave blank if unknown" />
          <p className="input-hint">Use a field observation or a real sensor reading. This app does not generate readings.</p>
          <div className="form-grid">
            <label>Soil type <span className="optional">optional</span><select name="soilType" value={form.soilType} onChange={update}><option value="">Not sure</option><option>Sand</option><option>Loam</option><option>Clay</option><option>Silt</option><option>Other</option></select></label>
            <label>Irrigation method <span className="optional">optional</span><select name="irrigationMethod" value={form.irrigationMethod} onChange={update}><option value="">Not specified</option><option>Drip</option><option>Sprinkler</option><option>Furrow</option><option>Flood</option><option>Other</option></select></label>
          </div>
          {error && <Notice kind="error">{error}</Notice>}
          <button className="button button-primary button-full" type="submit" disabled={!place || loading || loadingForecast}>
            {loading ? <LoaderCircle className="spin" size={18} /> : <Sparkles size={18} />}
            {loading ? "Checking field details…" : "Get decision support"}
          </button>
          <p className="form-disclaimer"><ShieldAlert size={16} /> Prototype guidance only. Thresholds vary by crop, stage, soil, and field; verify locally.</p>
        </form>

        <aside className="irrigation-result-column">
          {!result && !loading && <div className="card result-placeholder"><span className="result-placeholder-icon"><Droplets size={25} /></span><h2>Your guidance will appear here</h2><p>Choose your crop, growth stage, field location, and provide moisture if known.</p><div className="result-steps"><span>01 <b>Field details</b></span><span>02 <b>Forecast context</b></span><span>03 <b>Plain-language guidance</b></span></div></div>}
          {loading && <div className="loading-panel card"><LoaderCircle className="spin" size={22} /> Reviewing field details…</div>}
          {result && (
            <article className={`card recommendation recommendation-${result.status}`}>
              <span className="eyebrow">DECISION SUPPORT · PROTOTYPE</span>
              <h2>{statusNames[result.status] || "Field guidance"}</h2>
              <p>{result.recommendation}</p>
              <div className="result-moisture"><span>Entered soil moisture</span><strong>{result.soilMoisture.value === null ? "Not provided" : `${result.soilMoisture.value}%`}</strong><small>{result.soilMoisture.source}</small></div>
              <h3>Factors considered</h3>
              <ul className="factor-list">{result.factors.map((factor) => <li key={factor}>{factor}</li>)}</ul>
              <Notice kind="info">{result.disclaimer}</Notice>
            </article>
          )}
        </aside>
      </div>
    </>
  );
}
