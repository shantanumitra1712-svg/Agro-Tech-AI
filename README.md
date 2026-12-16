# Agrotech AI

A locally runnable, farmer-focused decision-support MVP. The first working paths are location search, live weather from Open-Meteo, and transparent rule-based irrigation guidance. Local AI and Firebase are optional integrations; disease detection and market prices report clearly when they are not configured.

## Requirements

- Node.js 18 or newer and npm
- Internet access for Nominatim geocoding and Open-Meteo weather
- Optional: Ollama with `qwen2.5:3b` pulled for the farming assistant
- Optional: Firebase project credentials for Firebase Authentication

## Run locally

```bash
npm install
Copy-Item .env.example .env
npm run dev
```

Open the Vite URL printed in the terminal (usually http://localhost:5173). The Express API runs on port 3001. On macOS/Linux, copy the example env file with `cp .env.example .env`.

The weather service uses OpenStreetMap Nominatim with a configurable descriptive User-Agent. Set `NOMINATIM_USER_AGENT` in `.env` to include a real contact address before using geocoding beyond a personal demo. Search is cached and throttled; do not use this app for bulk geocoding.

## Optional integrations

### Local farming assistant

Install/start Ollama yourself, then run:

```bash
ollama pull qwen2.5:3b
```

The API connects to `OLLAMA_URL` (default `http://localhost:11434`) and uses `OLLAMA_MODEL` (default `qwen2.5:3b`). If Ollama or the model is unavailable, the UI shows an honest setup/error message. The assistant is informational and is not a substitute for local agronomy or emergency advice.

### Firebase Authentication

Create a Firebase project and enable Email/Password sign-in, then add its web-app values to `.env` using the `VITE_FIREBASE_*` names above. With no valid configuration, sign-in and registration are disabled; the app can still be explored in clearly labeled guest mode. No fake account is created.

## What is and is not live

- **Weather:** live Open-Meteo forecast after selecting a geocoded location.
- **Irrigation:** prototype decision support using the farmer-entered soil-moisture value and available forecast; it is not an irrigation prescription. Crop/soil-specific thresholds are deliberately configurable.
- **Assistant:** local Ollama only; no cloud AI fallback.
- **Disease detection:** integration UI is present but no model/service is configured. No image is classified or prediction fabricated.
- **Market prices:** no usable API resource or key is configured/verified. No live or sample prices are shown.

## Checks

```bash
npm test
npm run build
```
