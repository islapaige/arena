"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Experts } from "@/components/Experts";
import { useLang } from "@/components/LanguageProvider";
import { PlacePicker } from "@/components/PlacePicker";
import { useGuard } from "@/components/SessionProvider";
import { Loading, Shell } from "@/components/Shell";
import { UVChart } from "@/components/UVChart";
import { dayLabel, useForecast } from "@/lib/useForecast";
import { fmtTime } from "@/lib/plan";
import { uvAtMinute, uvLevel } from "@/lib/uv";
import type { Words } from "@/lib/i18n";

// Home: hello, UV right now, hour-by-hour chart, plan button, expert interviews.
export default function Home() {
  const { t, lang } = useLang();
  const { ready, profile } = useGuard("quiz");
  const { place, setPlace, placeLoaded, forecast, error, retry } = useForecast();
  const [dayIdx, setDayIdx] = useState(0);
  const [hour, setHour] = useState<number | "now">("now");
  const [picking, setPicking] = useState(false);

  // start on "right now" for today, noon for other days
  useEffect(() => {
    if (!forecast) return;
    setHour(dayIdx === 0 ? "now" : 12);
  }, [forecast, dayIdx]);

  if (!ready || !placeLoaded) return <Loading />;

  const day = forecast?.days[dayIdx];
  const nowMin = forecast ? forecast.nowHour * 60 + forecast.nowMinute : 12 * 60;
  const isNow = hour === "now" && dayIdx === 0;
  const atMin = isNow ? nowMin : (hour === "now" ? 12 : hour) * 60;
  const uv = day ? uvAtMinute(day.hours, atMin) : 0;
  const lvl = uvLevel(uv);

  return (
    <Shell>
      <header className="stack" style={{ gap: 0 }}>
        <h1>
          {t.hello}
          {profile?.firstName ? `, ${profile.firstName}` : ""}!
        </h1>
        {place && !picking && (
          <button className="link-btn" style={{ alignSelf: "flex-start", padding: "4px 0" }} onClick={() => setPicking(true)}>
            {place.name} · {t.change}
          </button>
        )}
      </header>

      {(!place || picking) && (
        <PlacePicker
          onPick={(p) => {
            setPlace(p);
            setPicking(false);
          }}
          onCancel={place ? () => setPicking(false) : undefined}
        />
      )}

      {place && !picking && (
        <>
          {error && (
            <div className="warn stack" style={{ gap: 8 }}>
              <span>{t.uvError}</span>
              <button className="btn ghost" onClick={retry}>
                {t.retry}
              </button>
            </div>
          )}
          {!forecast && !error && <p className="muted">{t.loading}</p>}

          {forecast && day && (
            <>
              <div className="chips" role="tablist">
                {forecast.days.map((d, i) => (
                  <button key={d.date} role="tab" aria-selected={i === dayIdx} className={i === dayIdx ? "chip on" : "chip"} onClick={() => setDayIdx(i)}>
                    {dayLabel(d.date, i, lang, t.today, t.tomorrow)}
                  </button>
                ))}
              </div>

              <section className="uv-card" style={{ background: lvl.bg, color: lvl.ink }} aria-live="polite">
                <span style={{ fontSize: 14, fontWeight: 600 }}>
                  {isNow ? `${t.uvNow} · ${fmtTime(atMin)}` : `${t.uvAt} ${fmtTime(atMin)}`}
                </span>
                <div className="row" style={{ alignItems: "baseline", gap: 12 }}>
                  <span className="uv-num">{Math.round(uv)}</span>
                  <span style={{ fontSize: 22, fontWeight: 600 }}>{levelName(t, lvl.key)}</span>
                </div>
                <p style={{ fontSize: 16 }}>{advice(t, uv)}</p>
                <span style={{ fontSize: 13, opacity: 0.9 }}>
                  {t.uvMax}: {Math.round(day.max)}
                </span>
              </section>

              {dayIdx === 0 && !isNow && (
                <button className="link-btn" style={{ alignSelf: "flex-start", padding: 0, marginTop: -8 }} onClick={() => setHour("now")}>
                  {t.backToNow}
                </button>
              )}
              <UVChart hours={day.hours} selected={Math.floor(atMin / 60)} onSelect={setHour} />

              <Link href="/plan/" className="plan-cta">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="16" rx="3" />
                  <path d="M3 10h18M8 3v4M16 3v4" />
                </svg>
                <span className="stack" style={{ gap: 2, flex: 1 }}>
                  <strong style={{ fontSize: 17 }}>{t.planMyDay}</strong>
                  <span style={{ fontSize: 13, opacity: 0.9 }}>{t.planMyDaySub}</span>
                </span>
                <span aria-hidden="true">›</span>
              </Link>
              <p className="small">{t.uvSource}</p>
            </>
          )}
        </>
      )}

      <Experts />
      <p className="small">{t.notMedical}</p>
    </Shell>
  );
}

function levelName(t: Words, key: string): string {
  const names: Record<string, string> = { low: t.levelLow, moderate: t.levelModerate, high: t.levelHigh, veryHigh: t.levelVeryHigh, extreme: t.levelExtreme };
  return names[key] ?? "";
}

function advice(t: Words, uv: number): string {
  const u = Math.round(uv);
  if (u === 0) return t.lowSunNow;
  if (u >= 8) return t.adviceStayShade;
  if (u >= 6) return t.adviceHigh;
  if (u >= 3) return t.adviceModerate;
  return t.adviceLow;
}
