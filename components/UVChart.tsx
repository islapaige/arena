"use client";

import { fmtTime } from "@/lib/plan";
import { uvLevel, type HourUV } from "@/lib/uv";
import { useLang } from "./LanguageProvider";

// Hour-by-hour UV bars from 6 am to 6 pm. Tap a bar to see that hour.
export function UVChart({ hours, selected, onSelect }: { hours: HourUV[]; selected: number; onSelect: (hour: number) => void }) {
  const { t } = useLang();
  const day = hours.filter((h) => h.hour >= 6 && h.hour <= 18);
  const top = Math.max(11, ...day.map((h) => h.uv));

  return (
    <section className="card stack" style={{ gap: 10 }}>
      <div className="row between">
        <strong>{t.hourByHour}</strong>
        <span className="small">{t.tapAnHour}</span>
      </div>
      <div className="bars">
        {day.map((h) => {
          const lvl = uvLevel(h.uv);
          const on = h.hour === selected;
          return (
            <button
              key={h.hour}
              className={on ? "bar on" : "bar"}
              onClick={() => onSelect(h.hour)}
              aria-label={`${t.uvAt} ${fmtTime(h.hour * 60)}: ${Math.round(h.uv)}`}
              aria-pressed={on}
            >
              <span className="bar-v">{Math.round(h.uv)}</span>
              <span className="bar-b" style={{ height: `${Math.max(4, (h.uv / top) * 110)}px`, background: lvl.bg }} />
              <span className="bar-h">{h.hour > 12 ? h.hour - 12 : h.hour}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
