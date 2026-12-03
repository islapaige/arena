"use client";

import { useState } from "react";
import experts from "@/content/experts.json";
import { useLang } from "./LanguageProvider";

type Expert = {
  id: string;
  placeholder?: boolean;
  name: string;
  role: { es: string; en: string };
  quote: { es: string; en: string };
  photo?: string;
  video?: string;
};

const BASE = "/arena"; // same as basePath in next.config.ts

// Expert interviews, read from content/experts.json. Swipe sideways; tap to open.
export function Experts() {
  const { t, lang } = useLang();
  const list = experts as Expert[];
  const [open, setOpen] = useState<Expert | null>(null);
  if (!list.length) return null;

  return (
    <section className="stack" style={{ gap: 10 }}>
      <h2 style={{ fontSize: 22 }}>{t.expertsTitle}</h2>
      <div className="swipe">
        {list.map((e) => (
          <button key={e.id} className="expert" onClick={() => setOpen(e)}>
            <Avatar e={e} size={56} />
            <span className="expert-name">{e.name}</span>
            <span className="small">{e.role[lang]}</span>
            <span className="hand expert-quote">“{e.quote[lang]}”</span>
            {e.placeholder && <span className="tag">{t.expertsPlaceholder}</span>}
          </button>
        ))}
      </div>

      {open && (
        <div className="sheet-bg" onClick={() => setOpen(null)}>
          <div className="sheet stack" role="dialog" aria-modal="true" aria-label={open.name} onClick={(ev) => ev.stopPropagation()}>
            <div className="row" style={{ gap: 14 }}>
              <Avatar e={open} size={72} />
              <div className="stack" style={{ gap: 2 }}>
                <h2 style={{ fontSize: 22 }}>{open.name}</h2>
                <span className="small">{open.role[lang]}</span>
              </div>
            </div>
            <p className="hand" style={{ fontSize: 26, margin: 0, lineHeight: 1.2 }}>“{open.quote[lang]}”</p>
            {open.video && (
              <a className="btn teal" href={open.video} target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none" }}>
                {t.expertsWatch}
              </a>
            )}
            <button className="btn ghost" onClick={() => setOpen(null)}>
              {t.expertsClose}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function Avatar({ e, size }: { e: Expert; size: number }) {
  if (e.photo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={`${BASE}/experts/${e.photo}`} alt="" width={size} height={size} className="avatar" />;
  }
  const initials = e.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.36 }} aria-hidden="true">
      {initials}
    </span>
  );
}
