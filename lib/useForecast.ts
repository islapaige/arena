"use client";

import { useCallback, useEffect, useState } from "react";
import { getForecast, loadPlace, type Forecast, type Place } from "./uv";

// Loads the saved place (on this phone) and its UV forecast.
export function useForecast() {
  const [place, setPlace] = useState<Place | null>(null);
  const [placeLoaded, setPlaceLoaded] = useState(false);
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    setPlace(loadPlace());
    setPlaceLoaded(true);
  }, []);

  const load = useCallback(async (p: Place) => {
    setError(false);
    setForecast(null);
    try {
      setForecast(await getForecast(p));
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    if (place) load(place);
  }, [place, load]);

  return { place, setPlace, placeLoaded, forecast, error, retry: () => place && load(place) };
}

// "Hoy", "Mañana", then the weekday name.
export function dayLabel(date: string, index: number, lang: string, today: string, tomorrow: string): string {
  if (index === 0) return today;
  if (index === 1) return tomorrow;
  const name = new Date(date + "T12:00:00").toLocaleDateString(lang === "es" ? "es-CR" : "en-US", { weekday: "long" });
  return name.charAt(0).toUpperCase() + name.slice(1);
}
