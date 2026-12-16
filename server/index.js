import "dotenv/config";
import express from "express";
import axios from "axios";
import { recommendIrrigation } from "./irrigation.js";
import { FARMING_KNOWLEDGE } from "./knowledge.js";

const app = express();
const port = Number(process.env.PORT) || 3001;
const api = axios.create({ timeout: 12000 });
app.use(express.json({ limit: "1mb" }));

const geocodeCache = new Map();
let lastGeocodeAt = 0;
let geocodeQueue = Promise.resolve();
const CACHE_MS = 5 * 60 * 1000;

function searchNominatim(query) {
  const request = geocodeQueue.then(async () => {
    const delay = Math.max(0, 1100 - (Date.now() - lastGeocodeAt));
    if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
    lastGeocodeAt = Date.now();
    return api.get("https://nominatim.openstreetmap.org/search", {
      params: { q: query, format: "jsonv2", limit: 5, addressdetails: 1 },
      headers: {
        "User-Agent": process.env.NOMINATIM_USER_AGENT || "AgrotechAI/0.1 (local hackathon prototype; contact: configure-NOMINATIM_USER_AGENT)",
        "Accept-Language": "en",
      },
    });
  });
  geocodeQueue = request.then(() => undefined, () => undefined);
  return request;
}

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.get("/api/locations", async (req, res) => {
  const query = String(req.query.q || "").trim();
  if (query.length < 2) return res.status(400).json({ error: "Enter at least two characters to search." });
  const cached = geocodeCache.get(query.toLowerCase());
  if (cached && Date.now() - cached.at < CACHE_MS) return res.json({ results: cached.results });

  try {
    const response = await searchNominatim(query);
    const results = response.data.map((place) => ({
      id: place.place_id,
      name: place.name || place.display_name.split(",")[0],
      displayName: place.display_name,
      latitude: Number(place.lat),
      longitude: Number(place.lon),
    }));
    geocodeCache.set(query.toLowerCase(), { at: Date.now(), results });
    res.json({ results });
  } catch (error) {
    console.error("Location search failed:", error.message);
    res.status(502).json({ error: "Location search is temporarily unavailable. Try again shortly or use another place name." });
  }
});

app.get("/api/weather", async (req, res) => {
  const latitude = Number(req.query.lat);
  const longitude = Number(req.query.lon);
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 ||
      !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    return res.status(400).json({ error: "A valid selected location is required." });
  }

  try {
    const response = await api.get("https://api.open-meteo.com/v1/forecast", {
      params: {
        latitude,
        longitude,
        current: "temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code",
        daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
        forecast_days: 7,
        timezone: "auto",
      },
    });
    res.json(response.data);
  } catch (error) {
    console.error("Weather request failed:", error.message);
    res.status(502).json({ error: "Weather data is temporarily unavailable. Please try again later." });
  }
});

app.post("/api/irrigation", (req, res) => {
  try {
    res.json(recommendIrrigation(req.body));
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message || "Could not create an irrigation recommendation." });
  }
});

app.post("/api/assistant", async (req, res) => {
  const question = String(req.body?.message || "").trim();
  if (!question) return res.status(400).json({ error: "Enter a question first." });
  if (question.length > 2000) return res.status(400).json({ error: "Keep your question under 2,000 characters." });
  const baseURL = (process.env.OLLAMA_URL || "http://localhost:11434").replace(/\/$/, "");
  const model = process.env.OLLAMA_MODEL || "qwen2.5:3b";
  try {
    const response = await api.post(`${baseURL}/api/chat`, {
      model,
      stream: false,
      messages: [
        {
          role: "system",
          content: `You are a local, practical farming information assistant. Give cautious, plain-language guidance. Ask for missing context such as crop, growth stage, soil, and location. Do not claim to diagnose disease, prescribe pesticides, or replace local agronomists. Encourage label directions and local expert advice for chemical use. Use this general knowledge base as background, and be clear when local or crop-specific information is missing:\n${FARMING_KNOWLEDGE}`,
        },
        { role: "user", content: question },
      ],
    }, { timeout: 90000 });
    res.json({ answer: response.data.message?.content || "", model });
  } catch (error) {
    console.error("Ollama request failed:", error.message);
    res.status(503).json({
      error: `Local assistant unavailable. Start Ollama and make sure the "${model}" model is installed.`,
    });
  }
});

app.post("/api/disease", (_req, res) => {
  res.status(503).json({ error: "Disease detection is not configured: no model or inference service is connected. No image was classified." });
});

app.get("/api/market", (_req, res) => {
  res.status(503).json({ error: "Market-price data is unavailable: a usable live source has not been configured or verified. No sample prices are shown." });
});

app.listen(port, () => {
  console.log(`Agrotech AI API listening at http://localhost:${port}`);
});
