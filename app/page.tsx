"use client";

import { SunLogo } from "@/components/SunLogo";
import { useLang } from "@/components/LanguageProvider";

export default function Home() {
  const { t, toggle } = useLang();

  return (
    <main className="app" style={{ justifyContent: "center", alignItems: "center", textAlign: "center" }}>
      <button className="chip-btn" onClick={toggle} style={{ alignSelf: "flex-end" }}>
        {t.switchLang}
      </button>
      <SunLogo size={140} />
      <h1 style={{ fontSize: 48 }}>Arena</h1>
      <p className="hand" style={{ fontSize: 26, margin: 0, color: "var(--sunset-dark)" }}>{t.handLine}</p>
      <p className="muted" style={{ fontSize: 17, maxWidth: 320, margin: 0 }}>{t.tagline}</p>
      <p className="card" style={{ margin: "12px 0 0" }}>{t.comingSoon}</p>
      <p className="small" style={{ marginTop: "auto" }}>{t.notMedical}</p>
    </main>
  );
}
