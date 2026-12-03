"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { words, type Lang, type Words } from "@/lib/i18n";

type LangState = { lang: Lang; t: Words; toggle: () => void };

const LangContext = createContext<LangState>({ lang: "es", t: words.es, toggle: () => {} });

// Remembers the chosen language on this phone only.
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("es");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("arena-lang");
      if (saved === "es" || saved === "en") setLang(saved);
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const toggle = () => {
    const next: Lang = lang === "es" ? "en" : "es";
    setLang(next);
    try {
      localStorage.setItem("arena-lang", next);
    } catch {}
  };

  return <LangContext.Provider value={{ lang, t: words[lang], toggle }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
