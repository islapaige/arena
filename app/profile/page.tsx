"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLang } from "@/components/LanguageProvider";
import { useGuard } from "@/components/SessionProvider";
import { Loading, Shell } from "@/components/Shell";
import { errorText } from "@/lib/errors";
import { SKIN_TONES, SKIN_TYPES } from "@/lib/quiz";

// Profile: name, skin type, retake quiz, language, sign out, delete everything.
export default function Profile() {
  const { t, lang, toggle } = useLang();
  const { ready, store, user, profile, refresh } = useGuard("account");
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  if (!ready || !store) return <Loading />;
  const type = profile?.skinType ?? null;

  const signOut = async () => {
    await store.signOut();
    await refresh();
    router.replace("/welcome/");
  };

  const del = async () => {
    setBusy(true);
    setMsg("");
    try {
      await store.deleteAccount();
      await refresh();
      router.replace("/welcome/");
    } catch (err) {
      setMsg(errorText(t, err));
      setBusy(false);
    }
  };

  return (
    <Shell>
      <h1>{t.profileTitle}</h1>

      <section className="card stack" style={{ gap: 4 }}>
        <strong style={{ fontSize: 20 }}>{profile?.firstName}</strong>
        <span className="small">{user?.email}</span>
      </section>

      <section className="card stack">
        <span className="small">{t.profileSkin}</span>
        {type ? (
          <div className="row" style={{ gap: 14 }}>
            <span
              style={{
                width: 56, height: 56, borderRadius: "50%", background: SKIN_TONES[type - 1], display: "flex", alignItems: "center",
                justifyContent: "center", fontFamily: "var(--font-heading), serif", fontWeight: 400, fontSize: 26, color: type >= 5 ? "#fff" : "var(--bronze)",
              }}
            >
              {type}
            </span>
            <strong>{SKIN_TYPES[type - 1].name[lang]}</strong>
          </div>
        ) : null}
        <Link href="/quiz/" className="btn ghost" style={{ display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none" }}>
          {t.profileRetake}
        </Link>
      </section>

      <section className="card row between">
        <span>{t.profileLanguage}</span>
        <button className="chip-btn" onClick={toggle}>
          {t.switchLang}
        </button>
      </section>

      <section className="card stack" style={{ gap: 4 }}>
        <strong>{t.profileStored}</strong>
        <p className="small">{t.profileStoredList}</p>
      </section>

      <button className="btn ghost" onClick={signOut}>
        {t.profileSignOut}
      </button>

      {!confirming ? (
        <button className="link-btn" style={{ color: "#8A2218" }} onClick={() => setConfirming(true)}>
          {t.profileDelete}
        </button>
      ) : (
        <div className="warn stack">
          <span>{t.profileDeleteConfirm}</span>
          <button className="btn danger" onClick={del} disabled={busy}>
            {t.profileDeleteYes}
          </button>
          <button className="btn ghost" onClick={() => setConfirming(false)} disabled={busy}>
            {t.cancel}
          </button>
        </div>
      )}
      {msg && <p className="warn">{msg}</p>}

      <p className="small">{t.notMedical}</p>
    </Shell>
  );
}
