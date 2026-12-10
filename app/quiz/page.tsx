"use client";

import Link from "next/link";
import { useState } from "react";
import { useLang } from "@/components/LanguageProvider";
import { useGuard } from "@/components/SessionProvider";
import { Loading } from "@/components/Shell";
import { errorText } from "@/lib/errors";
import { QUESTIONS, SKIN_TONES, SKIN_TYPES, skinTypeFrom } from "@/lib/quiz";

// The skin quiz: one question per screen, then your skin type 1–6.
export default function Quiz() {
  const { t, lang } = useLang();
  const { ready, store, refresh } = useGuard("account");
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<number | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  if (!ready || !store) return <Loading />;

  const total = QUESTIONS.length;
  const q = QUESTIONS[Math.min(step, total - 1)];

  const choose = async (points: number) => {
    const next = [...answers.slice(0, step), points];
    setAnswers(next);
    if (step + 1 < total) {
      setStep(step + 1);
      return;
    }
    const type = skinTypeFrom(next); // uses all 6 answers, including the skin-tone chart
    // The database keeps exactly 5 answers (the original questions), so the
    // skin-tone pick is used for the skin type but not stored on its own.
    const saved = next.filter((_, i) => QUESTIONS[i].id !== "tone");
    setBusy(true);
    setMsg("");
    try {
      await store.saveQuiz(saved, type);
      await refresh();
      setResult(type);
      setStep(total);
    } catch (err) {
      setMsg(errorText(t, err));
    } finally {
      setBusy(false);
    }
  };

  const restart = () => {
    setStep(0);
    setAnswers([]);
    setResult(null);
  };

  const progress = Math.round((Math.min(step, total) / total) * 100);

  return (
    <main className="app">
      <div className="row">
        <button
          className="chip-btn"
          aria-label={t.back}
          onClick={() => (step > 0 && result === null ? setStep(step - 1) : undefined)}
          disabled={step === 0 || result !== null}
          style={{ width: 44, padding: 0 }}
        >
          ‹
        </button>
        <div style={{ flex: 1, height: 8, borderRadius: 4, background: "var(--line)", overflow: "hidden" }}>
          <div style={{ height: 8, width: `${progress}%`, background: "var(--turquoise-dark)" }} />
        </div>
        <span className="small" style={{ minWidth: 34, textAlign: "right" }}>
          {result === null ? `${step + 1}/${total}` : "✓"}
        </span>
      </div>

      {result === null ? (
        <>
          <div className="stack" style={{ gap: 8 }}>
            <span className="eyebrow">{t.quizEyebrow}</span>
            <h1>{q.title[lang]}</h1>
            <p className="muted">{q.help[lang]}</p>
          </div>
          {q.chart ? (
            <ul className="tone-chart">
              {q.options.map((o) => (
                <li key={o.points}>
                  <button
                    className={answers[step] === o.points ? "tone on" : "tone"}
                    onClick={() => choose(o.points)}
                    disabled={busy}
                    aria-pressed={answers[step] === o.points}
                  >
                    <span className="tone-swatch" style={{ background: o.swatch }} />
                    <span>{o.label[lang]}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
          <ul className="list">
            {q.options.map((o) => (
              <li key={o.points + o.label.en}>
                <button
                  className={answers[step] === o.points ? "option with-swatch on" : "option with-swatch"}
                  onClick={() => choose(o.points)}
                  disabled={busy}
                >
                  <span className="swatch" style={{ background: o.swatch }} />
                  <span>{o.label[lang]}</span>
                </button>
              </li>
            ))}
          </ul>
          )}
          {msg && <p className="warn">{msg}</p>}
          <p className="small" style={{ marginTop: "auto" }}>
            {t.quizSkinNote}
          </p>
        </>
      ) : (
        <>
          <div className="stack" style={{ alignItems: "center", textAlign: "center", gap: 14, paddingTop: 16 }}>
            <span className="eyebrow">{t.quizResultEyebrow}</span>
            <div
              style={{
                width: 150, height: 150, borderRadius: "50%", background: SKIN_TONES[result - 1], border: "6px solid #fff",
                boxShadow: "0 8px 24px rgba(58,36,24,.15)", display: "flex", alignItems: "center", justifyContent: "center",
              }}
            >
              <span style={{ fontFamily: "var(--font-heading), serif", fontWeight: 400, fontSize: 64, color: result >= 5 ? "#fff" : "var(--bronze)" }}>{result}</span>
            </div>
            <h1>{SKIN_TYPES[result - 1].name[lang]}</h1>
            <p className="muted" style={{ fontSize: 17, maxWidth: 320 }}>
              {SKIN_TYPES[result - 1].text[lang]}
            </p>
            <div className="row" style={{ gap: 4 }} aria-hidden="true">
              {SKIN_TONES.map((c, i) => (
                <span key={c} style={{ width: 40, height: 10, borderRadius: 5, background: c, outline: i === result - 1 ? "2px solid var(--turquoise-dark)" : "none", outlineOffset: 2 }} />
              ))}
            </div>
          </div>
          <div className="stack" style={{ marginTop: "auto" }}>
            <Link href="/" className="btn" style={{ display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none" }}>
              {t.quizSeeUV}
            </Link>
            <button className="btn ghost" onClick={restart}>
              {t.quizRetake}
            </button>
          </div>
          <p className="small" style={{ textAlign: "center" }}>
            {t.notMedical}
          </p>
        </>
      )}
    </main>
  );
}
