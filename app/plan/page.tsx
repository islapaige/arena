"use client";

import Link from "next/link";
import { useState } from "react";
import { useLang } from "@/components/LanguageProvider";
import { useGuard } from "@/components/SessionProvider";
import { Loading, Shell } from "@/components/Shell";
import { burnAdjust, buildPlan, fmtTime, type Goal, type Step } from "@/lib/plan";
import { dayLabel, useForecast } from "@/lib/useForecast";
import type { Words } from "@/lib/i18n";

const DAY_END = 17 * 60 + 30; // "all day" ends at 5:30 pm

// Your sun plan: pick day, arrival, time and goal → sun / shade / pool steps.
export default function Plan() {
  const { t, lang } = useLang();
  const { ready, profile, logs } = useGuard("quiz");
  const { place, placeLoaded, forecast, error, retry } = useForecast();
  const [dayIdx, setDayIdx] = useState(0);
  const [startChoice, setStartChoice] = useState<number | "now">("now");
  const [length, setLength] = useState(1); // index into LENGTHS
  const [goal, setGoal] = useState<Goal>(1);

  if (!ready || !placeLoaded) return <Loading />;
  const skinType = profile?.skinType ?? 0;

  if (!place) {
    return (
      <Shell>
        <h1>{t.planTitle}</h1>
        <p className="note">{t.planNoPlace}</p>
        <Link href="/" className="btn" style={{ display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none" }}>
          {t.navToday}
        </Link>
      </Shell>
    );
  }

  // arrival time: "now" (today only, rounded up to 15 min) or a chosen hour
  const nowMin = forecast ? Math.ceil((forecast.nowHour * 60 + new Date().getMinutes()) / 15) * 15 : 8 * 60;
  const isToday = dayIdx === 0;
  const startOptions: (number | "now")[] = isToday ? ["now"] : [];
  for (let h = 6; h <= 16; h++) if (!isToday || h * 60 > nowMin) startOptions.push(h * 60);
  const chosen = startOptions.includes(startChoice) ? startChoice : startOptions[0] ?? 8 * 60;
  const start = chosen === "now" ? nowMin : chosen;

  const LENGTHS = [
    { label: t.plan1h, min: 60 },
    { label: t.plan2h, min: 120 },
    { label: t.planHalf, min: 240 },
    { label: t.planAll, min: Math.max(60, DAY_END - start) },
  ];
  const duration = LENGTHS[length].min;
  const goals: { label: string; v: Goal }[] = [
    { label: t.goalProtect, v: 0 },
    { label: t.goalGlow, v: 1 },
    { label: t.goalColor, v: 2 },
  ];

  const day = forecast?.days[dayIdx];
  const tooLate = isToday && start >= 18 * 60;
  const steps = day && !tooLate ? buildPlan({ skinType, hours: day.hours, start, duration, goal, logs }) : [];
  const { blocked } = burnAdjust(logs);
  const hasHighUV = steps.some((s) => s.reason === "uvHigh");

  return (
    <Shell>
      <div className="stack" style={{ gap: 2 }}>
        <span className="small">
          {place.name} · {t.planSkin} {skinType}
        </span>
        <h1>{t.planTitle}</h1>
      </div>

      {error && (
        <div className="warn stack" style={{ gap: 8 }}>
          <span>{t.uvError}</span>
          <button className="btn ghost" onClick={retry}>
            {t.retry}
          </button>
        </div>
      )}
      {!forecast && !error && <p className="muted">{t.loading}</p>}

      {forecast && (
        <section className="stack" style={{ gap: 10 }}>
          <strong style={{ fontSize: 14 }}>{t.planDay}</strong>
          <div className="chips">
            {forecast.days.map((d, i) => (
              <button key={d.date} className={i === dayIdx ? "chip on" : "chip"} aria-pressed={i === dayIdx} onClick={() => setDayIdx(i)}>
                {dayLabel(d.date, i, lang, t.today, t.tomorrow)}
              </button>
            ))}
          </div>

          <label className="field" style={{ fontSize: 14 }}>
            {t.planStart}
            <select
              className="input"
              value={String(chosen)}
              onChange={(e) => setStartChoice(e.target.value === "now" ? "now" : Number(e.target.value))}
            >
              {startOptions.map((o) => (
                <option key={String(o)} value={String(o)}>
                  {o === "now" ? `${t.planNow} (${fmtTime(nowMin)})` : fmtTime(o)}
                </option>
              ))}
            </select>
          </label>

          <strong style={{ fontSize: 14 }}>{t.planHowLong}</strong>
          <div className="chips">
            {LENGTHS.map((l, i) => (
              <button key={l.label} className={i === length ? "chip on" : "chip"} aria-pressed={i === length} onClick={() => setLength(i)}>
                {l.label}
              </button>
            ))}
          </div>

          <strong style={{ fontSize: 14 }}>{t.planGoal}</strong>
          <div className="chips">
            {goals.map((g) => (
              <button key={g.v} className={g.v === goal ? "chip on" : "chip"} aria-pressed={g.v === goal} onClick={() => setGoal(g.v)}>
                {g.label}
              </button>
            ))}
          </div>
        </section>
      )}

      {blocked && <p className="warn">{t.planRestWarn}</p>}
      {tooLate && <p className="note">{t.planTooLate}</p>}

      {steps.length > 0 && (
        <section className="card steps" aria-label={t.planTitle}>
          {steps.map((s, i) => (
            <StepRow key={i} s={s} t={t} />
          ))}
        </section>
      )}

      {hasHighUV && <p className="warn">{t.planHighUVWarn}</p>}
      <p className="small">{t.neverSafeTan}</p>
      <p className="small">{t.notMedical}</p>
    </Shell>
  );
}

const LOOK: Record<Step["kind"], { bg: string; ink: string; icon: string }> = {
  sunscreen: { bg: "#F8DED3", ink: "#6E2610", icon: "SPF" },
  sun: { bg: "#F7D28B", ink: "#3A2418", icon: "☀" },
  shade: { bg: "#DDF1EE", ink: "#0E4F4C", icon: "☂" },
  pool: { bg: "#BFE3F0", ink: "#0F3F55", icon: "≈" },
  free: { bg: "#EFE4D6", ink: "#3A2418", icon: "·" },
  end: { bg: "#F2B441", ink: "#3A2418", icon: "◐" },
};

function StepRow({ s, t }: { s: Step; t: Words }) {
  const look = LOOK[s.kind];
  let title = "";
  let sub = "";
  switch (s.kind) {
    case "sunscreen":
      title = s.reason === "start" ? t.stepSunscreenStart : s.reason === "afterSwim" ? t.stepAfterSwim : t.stepReapply;
      sub = s.reason === "start" ? t.stepSunscreenStartSub : s.reason === "afterSwim" ? t.stepAfterSwimSub : t.stepReapplySub;
      break;
    case "sun":
      title = `${t.stepSun} · ${s.minutes} ${t.min}`;
      sub = `UV ${Math.round(s.uv)} · ${t.stepSunSub}`;
      break;
    case "shade":
      title = `${t.stepShade} · ${s.minutes} ${t.min}`;
      sub = s.reason === "uvHigh" ? t.stepShadeUV : s.reason === "rest" ? t.stepShadeRest : t.stepShadeAfterSun;
      break;
    case "pool":
      title = `${t.stepPool} · ${s.minutes} ${t.min}`;
      sub = t.stepPoolSub;
      break;
    case "free":
      title = `${t.stepFree} · ${s.minutes} ${t.min}`;
      sub = t.stepFreeSub;
      break;
    case "end":
      title = t.stepEnd;
      sub = t.stepEndSub;
      break;
  }
  return (
    <div className="step">
      <span className="step-t">{fmtTime(s.at)}</span>
      <span className="step-dot" style={{ background: look.bg, color: look.ink, fontSize: look.icon.length > 1 ? 11 : 18, fontWeight: 700 }} aria-hidden="true">
        {look.icon}
      </span>
      <span className="step-x">
        <strong>{title}</strong>
        <span className="small">{sub}</span>
      </span>
    </div>
  );
}
