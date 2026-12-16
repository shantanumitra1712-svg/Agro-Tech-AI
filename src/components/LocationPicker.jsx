import { useState } from "react";
import { LoaderCircle, MapPin, Search } from "lucide-react";
import { api } from "../lib/api.js";

export default function LocationPicker({ onSelect, selectedName }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async   function search(event) {
    event?.preventDefault();
    if (query.trim().length < 2) {
      setError("Enter at least two characters to search.");
      return;
    }
    setLoading(true);
    setError("");
    setResults([]);
    try {
      const data = await api(`/locations?q=${encodeURIComponent(query.trim())}`);
      setResults(data.results);
      if (!data.results.length) setError("No matching places found. Try a nearby town or district.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="location-picker">
      <div className="search-form" role="search">
        <label className="sr-only" htmlFor="location-search">Search city, district, or village</label>
        <MapPin size={19} aria-hidden="true" />
        <input
          id="location-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") search(event);
          }}
          placeholder={selectedName || "Search city, district, or village"}
          autoComplete="off"
        />
        <button className="button button-primary search-button" type="button" onClick={search} disabled={loading}>
          {loading ? <LoaderCircle className="spin" size={18} /> : <Search size={18} />}
          <span>{loading ? "Searching" : "Search"}</span>
        </button>
      </div>
      {error && <p className="field-error" role="alert">{error}</p>}
      {results.length > 0 && (
        <ul className="location-results" aria-label="Location search results">
          {results.map((place) => (
            <li key={place.id}>
              <button
                type="button"
                onClick={() => {
                  onSelect(place);
                  setResults([]);
                  setQuery("");
                  setError("");
                }}
              >
                <MapPin size={17} aria-hidden="true" />
                <span><strong>{place.name}</strong><small>{place.displayName}</small></span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
