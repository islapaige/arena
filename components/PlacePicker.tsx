"use client";

import { useState, type FormEvent } from "react";
import { searchTowns, savePlace, type Place, type TownResult } from "@/lib/uv";
import { useLang } from "./LanguageProvider";

// "Use my location" or type a town. The choice is saved only on this phone.
export function PlacePicker({ onPick, onCancel }: { onPick: (p: Place) => void; onCancel?: () => void }) {
  const { t, lang } = useLang();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<TownResult[] | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const pick = (p: Place) => {
    savePlace(p);
    onPick(p);
  };

  const useLocation = () => {
    setMsg("");
    if (!navigator.geolocation) return setMsg(t.locationDenied);
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setBusy(false);
        // rounded to about 1 km: enough for UV, not an exact location
        pick({ name: t.myLocation, lat: Math.round(pos.coords.latitude * 100) / 100, lon: Math.round(pos.coords.longitude * 100) / 100 });
      },
      () => {
        setBusy(false);
        setMsg(t.locationDenied);
      },
      { timeout: 10000, maximumAge: 600000 }
    );
  };

  const search = async (e: FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setBusy(true);
    setMsg("");
    try {
      const r = await searchTowns(query, lang);
      setResults(r);
      if (!r.length) setMsg(t.noTowns);
    } catch {
      setMsg(t.errNetwork);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card stack">
      <h2 style={{ fontSize: 22 }}>{t.chooseTown}</h2>
      <button className="btn teal" onClick={useLocation} disabled={busy}>
        {t.useMyLocation}
      </button>
      <form onSubmit={search} className="stack" style={{ gap: 8 }}>
        <label htmlFor="town" className="small">
          {t.orTypeTown}
        </label>
        <div className="row">
          <input id="town" className="input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.townPlaceholder} autoComplete="off" />
          <button className="btn small-btn" type="submit" disabled={busy}>
            {t.search}
          </button>
        </div>
      </form>
      {msg && <p className="small" role="status">{msg}</p>}
      {results && results.length > 0 && (
        <ul className="list">
          {results.map((r, i) => (
            <li key={i}>
              <button className="option" onClick={() => pick({ name: r.name, lat: r.lat, lon: r.lon })}>
                <strong>{r.name}</strong>
                <span className="small">{r.detail}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {onCancel && (
        <button className="link-btn" onClick={onCancel}>
          {t.cancel}
        </button>
      )}
    </section>
  );
}
