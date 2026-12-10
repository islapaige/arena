"use client";

import { useState } from "react";
import { useLang } from "@/components/LanguageProvider";
import { useGuard } from "@/components/SessionProvider";
import { Loading, Shell } from "@/components/Shell";
import { errorText } from "@/lib/errors";
import { burnAdjust, type BurnResult } from "@/lib/plan";
import { todayISO } from "@/lib/store";

const COLORS: Record<BurnResult, string> = { fine: "#8FD9D3", pink: "#F7B9C9", red: "#DE5046", painful: "#8A2218" };

// Burn log: how did your skin do? It changes your next plan.
export default function Log() {
  const { t, lang } = useLang();
  const { ready, store, logs, refresh } = useGuard("quiz");
  const [dayBack, setDayBack] = useState(0); // 0 = today, 1 = yesterday, 2 = 2 days ago
  const [saved, setSaved] = useState<BurnResult | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  if (!ready || !store) return <Loading />;

  const dates = [0, 1, 2].map((n) => {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d;
  });
  const day = todayISO(dates[dayBack]);
  const current = logs.find((l) => l.day === day)?.result;

  const options: { v: BurnResult; label: string; msg: string }[] = [
    { v: "fine", label: t.logFine, msg: t.logFineMsg },
    { v: "pink", label: t.logPink, msg: t.logPinkMsg },
    { v: "red", label: t.logRed, msg: t.logRedMsg },
    { v: "painful", label: t.logPainful, msg: t.logPainfulMsg },
  ];

  const save = async (v: BurnResult) => {
    setBusy(true);
    setMsg("");
    try {
      await store.saveLog(day, v);
      await refresh();
      setSaved(v);
    } catch (err) {
      setMsg(errorText(t, err));
    } finally {
      setBusy(false);
    }
  };

  const { factor, blocked } = burnAdjust(logs);
  const nextPlan = blocked ? t.logFactorRest : factor > 1 ? t.logFactorMore : factor < 1 ? t.logFactorLess : t.logFactorSame;
  const savedOpt = options.find((o) => o.v === saved);

  // calendar: the last 4 weeks, Monday first
  const end = new Date();
  const startCal = new Date();
  startCal.setDate(end.getDate() - 27);
  startCal.setDate(startCal.getDate() - ((startCal.getDay() + 6) % 7));
  const cells: { iso: string; n: number; result?: BurnResult }[] = [];
  for (const d = new Date(startCal); d <= end; d.setDate(d.getDate() + 1)) {
    const iso = todayISO(d);
    cells.push({ iso, n: d.getDate(), result: logs.find((l) => l.day === iso)?.result });
  }
  const weekdays = lang === "es" ? ["L", "M", "M", "J", "V", "S", "D"] : ["M", "T", "W", "T", "F", "S", "S"];
  const dayName = (d: Date, i: number) =>
    i === 0 ? t.today : d.toLocaleDateString(lang === "es" ? "es-CR" : "en-US", { weekday: "short", day: "numeric" });

  return (
    <Shell>
      <div className="stack" style={{ gap: 2 }}>
        <span className="small">{t.logSub}</span>
        <h1>{t.logTitle}</h1>
      </div>

      <div className="stack" style={{ gap: 8 }}>
        <strong style={{ fontSize: 14 }}>{t.logWhichDay}</strong>
        <div className="chips">
          {dates.map((d, i) => (
            <button key={i} className={i === dayBack ? "chip on" : "chip"} aria-pressed={i === dayBack} onClick={() => { setDayBack(i); setSaved(null); }}>
              {dayName(d, i)}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
        {options.map((o) => (
          <button key={o.v} className={current === o.v ? "option with-swatch on" : "option with-swatch"} style={{ minHeight: 72 }} onClick={() => save(o.v)} disabled={busy}>
            <span className="swatch" style={{ background: COLORS[o.v], width: 30, height: 30 }} />
            <strong style={{ fontSize: 15 }}>{o.label}</strong>
          </button>
        ))}
      </div>

      {msg && <p className="warn">{msg}</p>}
      {savedOpt && (
        <p className={saved === "painful" || saved === "red" ? "warn" : "note"} role="status">
          <strong>{t.logSaved}</strong> {savedOpt.msg}
        </p>
      )}

      <section className="card stack" style={{ gap: 6 }}>
        <span className="small">{t.logNextPlan}</span>
        <strong>{nextPlan}</strong>
      </section>

      <section className="card stack">
        <strong>{t.logCalendar}</strong>
        <div className="cal">
          {weekdays.map((w, i) => (
            <span key={i} className="cal-w">
              {w}
            </span>
          ))}
          {cells.map((c) => (
            <span
              key={c.iso}
              className={c.iso === todayISO() ? "cal-d today" : "cal-d"}
              style={c.result ? { background: COLORS[c.result], color: c.result === "red" || c.result === "painful" ? "#fff" : undefined } : undefined}
            >
              {c.n}
            </span>
          ))}
        </div>
        <div className="legend">
          {options.map((o) => (
            <span key={o.v}>
              <i style={{ background: COLORS[o.v] }} />
              {o.label}
            </span>
          ))}
          <span>
            <i style={{ background: "var(--sand)" }} />
            {t.logNone}
          </span>
        </div>
      </section>

      <p className="small">{t.notMedical}</p>
    </Shell>
  );
}
