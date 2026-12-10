// Talks to Open-Meteo (free weather data, no key needed).
// Docs: https://open-meteo.com/en/docs

export type Place = { name: string; lat: number; lon: number };
export type HourUV = { hour: number; uv: number };
export type DayUV = { date: string; max: number; hours: HourUV[] };
export type Forecast = { days: DayUV[]; nowDate: string; nowHour: number; nowMinute: number };

// Asks a website, gives up after 12 seconds, and tries one more time before failing.
// (Beach internet can be slow: better to show "Try again" than to load forever.)
async function fetchWithRetry(url: string): Promise<Response> {
  for (let attempt = 1; ; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12000);
    try {
      const res = await fetch(url, { signal: ctrl.signal });
      if (!res.ok) throw new Error("status " + res.status);
      return res;
    } catch (e) {
      if (attempt >= 2) throw e;
    } finally {
      clearTimeout(timer);
    }
  }
}

// Keeps a forecast for 10 minutes so switching screens doesn't ask Open-Meteo again.
const cache = new Map<string, { at: number; data: Forecast }>();

export async function getForecast(place: Place): Promise<Forecast> {
  const key = place.lat.toFixed(2) + "," + place.lon.toFixed(2);
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < 10 * 60 * 1000) return hit.data;
  const data = await fetchForecast(place);
  cache.set(key, { at: Date.now(), data });
  return data;
}

// Today + the next 2 days, hour by hour.
export async function fetchForecast(place: Place): Promise<Forecast> {
  const url =
    "https://api.open-meteo.com/v1/forecast" +
    `?latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}` +
    "&hourly=uv_index&daily=uv_index_max&timezone=auto&forecast_days=3";
  const res = await fetchWithRetry(url);
  const j = (await res.json()) as {
    utc_offset_seconds: number;
    hourly: { time: string[]; uv_index: (number | null)[] };
    daily: { time: string[]; uv_index_max: (number | null)[] };
  };

  const days: DayUV[] = j.daily.time.map((date, i) => ({ date, max: j.daily.uv_index_max[i] ?? 0, hours: [] }));
  j.hourly.time.forEach((t, i) => {
    // t looks like "2026-12-03T14:00", already in the place's own time zone
    const day = days.find((d) => d.date === t.slice(0, 10));
    if (day) day.hours.push({ hour: Number(t.slice(11, 13)), uv: j.hourly.uv_index[i] ?? 0 });
  });

  // "Now" in the place's time zone, not the phone's.
  const local = new Date(Date.now() + j.utc_offset_seconds * 1000);
  const nowDate = local.toISOString().slice(0, 10);
  const nowHour = local.getUTCHours();
  const nowMinute = local.getUTCMinutes();
  return { days, nowDate, nowHour, nowMinute };
}

// UV at an exact time of day (minutes after midnight), not just on the hour:
// Open-Meteo gives one value per hour, so we draw a straight line between them.
// Example: UV 6 at 10:00 and UV 8 at 11:00 → UV 7 at 10:30.
export function uvAtMinute(hours: HourUV[], minuteOfDay: number): number {
  const h = Math.floor(minuteOfDay / 60);
  const a = hours.find((x) => x.hour === h)?.uv ?? 0;
  const b = hours.find((x) => x.hour === h + 1)?.uv ?? a;
  return a + (b - a) * ((minuteOfDay % 60) / 60);
}

export type TownResult = Place & { detail: string };

// Turns a typed town name into coordinates.
export async function searchTowns(name: string, lang: string): Promise<TownResult[]> {
  const url =
    "https://geocoding-api.open-meteo.com/v1/search" +
    `?name=${encodeURIComponent(name.trim())}&count=6&language=${lang}&format=json`;
  const res = await fetchWithRetry(url);
  const j = (await res.json()) as {
    results?: { name: string; latitude: number; longitude: number; admin1?: string; country?: string }[];
  };
  return (j.results ?? []).map((r) => ({
    name: r.name,
    lat: r.latitude,
    lon: r.longitude,
    detail: [r.admin1, r.country].filter(Boolean).join(", "),
  }));
}

export type UVLevel = { key: "low" | "moderate" | "high" | "veryHigh" | "extreme"; bg: string; ink: string };

// Standard UV index bands, in Arena colors.
export function uvLevel(uv: number): UVLevel {
  const u = Math.round(uv);
  if (u >= 11) return { key: "extreme", bg: "#8E2F5E", ink: "#FFFFFF" };
  if (u >= 8) return { key: "veryHigh", bg: "#C2392F", ink: "#FFFFFF" };
  if (u >= 6) return { key: "high", bg: "#F39A6B", ink: "#3D2320" };
  if (u >= 3) return { key: "moderate", bg: "#F5C451", ink: "#3D2320" };
  return { key: "low", bg: "#8FD9D3", ink: "#3D2320" };
}

// ---- The chosen place is saved only on this phone (never in the database).
const PLACE_KEY = "arena-place";

export function loadPlace(): Place | null {
  try {
    const p = JSON.parse(localStorage.getItem(PLACE_KEY) || "null");
    if (p && typeof p.lat === "number" && typeof p.lon === "number" && typeof p.name === "string") return p;
  } catch {}
  return null;
}

export function savePlace(p: Place) {
  try {
    localStorage.setItem(PLACE_KEY, JSON.stringify(p));
  } catch {}
}
