export async function api(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status}).`);
  return data;
}

export function getWeather(place) {
  return api(`/weather?lat=${encodeURIComponent(place.latitude)}&lon=${encodeURIComponent(place.longitude)}`);
}
