"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { useLang } from "@/components/LanguageProvider";
import { useSession } from "@/components/SessionProvider";
import { Loading } from "@/components/Shell";
import { SunLogo } from "@/components/SunLogo";
import { errorText } from "@/lib/errors";

type Mode = "signUp" | "logIn" | "forgot";

// Sign up (first name + email + password) or log in. You must have an account to use Arena.
export default function Welcome() {
  const { t, toggle } = useLang();
  const { store, user, loading, refresh } = useSession();
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signUp");
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace("/");
  }, [loading, user, router]);

  if (loading || user || !store) return <Loading />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setMsg("");
    const em = email.trim();
    if (mode === "forgot") {
      if (!em) return setMsg(t.errFillAll);
      if (store.mode === "phone") return setMsg(t.resetPhoneMode);
      setBusy(true);
      try {
        await store.sendPasswordReset(em);
        setMsg(t.resetSent);
      } catch (err) {
        setMsg(errorText(t, err));
      } finally {
        setBusy(false);
      }
      return;
    }
    if (!em || !password || (mode === "signUp" && !firstName.trim())) return setMsg(t.errFillAll);
    if (mode === "signUp" && password.length < 6) return setMsg(t.errWeakPassword);
    setBusy(true);
    try {
      if (mode === "signUp") {
        const r = await store.signUp(firstName.trim().slice(0, 40), em, password);
        if (r === "checkEmail") {
          setMsg(t.checkEmail);
          setMode("logIn");
          return;
        }
      } else {
        await store.signIn(em, password);
      }
      await refresh();
      router.replace("/");
    } catch (err) {
      setMsg(errorText(t, err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="app">
      <button className="chip-btn" onClick={toggle} style={{ alignSelf: "flex-end" }}>
        {t.switchLang}
      </button>
      <div className="stack" style={{ alignItems: "center", textAlign: "center", gap: 10 }}>
        <SunLogo size={120} />
        <h1 style={{ fontSize: 46 }}>{t.appName}</h1>
        <p className="hand" style={{ fontSize: 26, color: "var(--sunset-dark)" }}>
          {t.handLine}
        </p>
        <p className="muted" style={{ fontSize: 17, maxWidth: 340 }}>
          {t.tagline}
        </p>
      </div>

      {store.mode === "phone" && <p className="banner">{t.phoneMode}</p>}

      <section className="card stack">
        {mode !== "forgot" && (
          <div className="chips" role="tablist">
            <button role="tab" aria-selected={mode === "signUp"} className={mode === "signUp" ? "chip on" : "chip"} onClick={() => { setMode("signUp"); setMsg(""); }}>
              {t.signUpTab}
            </button>
            <button role="tab" aria-selected={mode === "logIn"} className={mode === "logIn" ? "chip on" : "chip"} onClick={() => { setMode("logIn"); setMsg(""); }}>
              {t.logInTab}
            </button>
          </div>
        )}

        <form className="stack" onSubmit={submit} noValidate>
          {mode === "signUp" && (
            <label className="field">
              {t.firstName}
              <input className="input" value={firstName} onChange={(e) => setFirstName(e.target.value)} autoComplete="given-name" maxLength={40} />
            </label>
          )}
          <label className="field">
            {t.email}
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" />
          </label>
          {mode !== "forgot" && (
            <label className="field">
              {t.password}
              <input
                className="input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === "signUp" ? "new-password" : "current-password"}
              />
              {mode === "signUp" && <span className="small" style={{ fontWeight: 400 }}>{t.passwordHint}</span>}
            </label>
          )}
          {msg && (
            <p className="note" role="status">
              {msg}
            </p>
          )}
          <button className="btn" type="submit" disabled={busy}>
            {mode === "signUp" ? t.createAccount : mode === "logIn" ? t.logIn : t.sendReset}
          </button>
        </form>

        {mode === "logIn" && (
          <button className="link-btn" onClick={() => { setMode("forgot"); setMsg(""); }}>
            {t.forgotPassword}
          </button>
        )}
        {mode === "forgot" && (
          <button className="link-btn" onClick={() => { setMode("logIn"); setMsg(""); }}>
            {t.back}
          </button>
        )}
      </section>

      <p className="small" style={{ textAlign: "center" }}>
        {t.privacyLine}
      </p>
      <p className="small" style={{ textAlign: "center" }}>
        {t.notMedical}
      </p>
    </main>
  );
}
