"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useLang } from "@/components/LanguageProvider";
import { useSession } from "@/components/SessionProvider";
import { Loading } from "@/components/Shell";
import { errorText } from "@/lib/errors";

// Opened from the "reset password" email: choose a new password.
export default function Reset() {
  const { t } = useLang();
  const { store, loading, refresh } = useSession();
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  if (loading || !store) return <Loading />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 6) return setMsg(t.errWeakPassword);
    setBusy(true);
    setMsg("");
    try {
      await store.setNewPassword(password);
      await refresh();
      setDone(true);
    } catch (err) {
      setMsg(errorText(t, err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="app">
      <h1>{t.newPassword}</h1>
      {done ? (
        <>
          <p className="note">{t.passwordSaved}</p>
          <Link href="/" className="btn" style={{ display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none" }}>
            {t.navToday}
          </Link>
        </>
      ) : (
        <form className="card stack" onSubmit={submit}>
          <label className="field">
            {t.newPassword}
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
            <span className="small" style={{ fontWeight: 400 }}>{t.passwordHint}</span>
          </label>
          {msg && <p className="warn">{msg}</p>}
          <button className="btn" type="submit" disabled={busy}>
            {t.setPassword}
          </button>
        </form>
      )}
    </main>
  );
}
