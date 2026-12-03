// Where Arena saves accounts and data.
//
// - "cloud": Supabase (login + database). Used when the build has the Supabase keys
//   (GitHub Actions secrets SUPABASE_URL and SUPABASE_ANON_KEY).
// - "phone": a backup that saves everything only on this phone. Used until the keys exist,
//   so the app always works for testing and for the demo.

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { BurnLog, BurnResult } from "./plan";

export type User = { id: string; email: string };
export type Profile = { firstName: string; skinType: number | null; answers: number[] | null };

export type SignUpResult = "signedIn" | "checkEmail";

export interface Store {
  mode: "cloud" | "phone";
  getUser(): Promise<User | null>;
  signUp(firstName: string, email: string, password: string): Promise<SignUpResult>;
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
  sendPasswordReset(email: string): Promise<void>;
  setNewPassword(password: string): Promise<void>;
  getProfile(): Promise<Profile | null>;
  saveQuiz(answers: number[], skinType: number): Promise<void>;
  getLogs(): Promise<BurnLog[]>;
  saveLog(day: string, result: BurnResult): Promise<void>;
  deleteAccount(): Promise<void>;
}

// Error codes the screens turn into friendly words (see lib/i18n.ts, "errors").
export class StoreError extends Error {
  constructor(public code: "badLogin" | "emailTaken" | "weakPassword" | "noAccount" | "network" | "unknown") {
    super(code);
  }
}

// ------------------------------------------------------------------ cloud (Supabase)

function cloudStore(sb: SupabaseClient): Store {
  const uid = async () => {
    const { data } = await sb.auth.getSession();
    const id = data.session?.user.id;
    if (!id) throw new StoreError("noAccount");
    return id;
  };
  const fail = (e: { message?: string; status?: number } | null): never => {
    const m = (e?.message || "").toLowerCase();
    if (m.includes("invalid login")) throw new StoreError("badLogin");
    if (m.includes("already registered") || m.includes("already been registered")) throw new StoreError("emailTaken");
    if (m.includes("password")) throw new StoreError("weakPassword");
    if (m.includes("fetch") || m.includes("network")) throw new StoreError("network");
    throw new StoreError("unknown");
  };

  return {
    mode: "cloud",
    async getUser() {
      const { data } = await sb.auth.getSession();
      const u = data.session?.user;
      return u ? { id: u.id, email: u.email ?? "" } : null;
    },
    async signUp(firstName, email, password) {
      const { data, error } = await sb.auth.signUp({
        email,
        password,
        options: { data: { first_name: firstName }, emailRedirectTo: window.location.origin + "/arena/" },
      });
      if (error) fail(error);
      // Supabase returns a user with no identities when the email is already taken.
      if (data.user && data.user.identities && data.user.identities.length === 0) throw new StoreError("emailTaken");
      return data.session ? "signedIn" : "checkEmail";
    },
    async signIn(email, password) {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) fail(error);
    },
    async signOut() {
      await sb.auth.signOut();
    },
    async sendPasswordReset(email) {
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + "/arena/reset/" });
      if (error) fail(error);
    },
    async setNewPassword(password) {
      const { error } = await sb.auth.updateUser({ password });
      if (error) fail(error);
    },
    async getProfile() {
      const id = await uid();
      const { data, error } = await sb.from("profiles").select("first_name, skin_type, quiz_answers").eq("id", id).maybeSingle();
      if (error) fail(error);
      if (!data) return null;
      return { firstName: data.first_name ?? "", skinType: data.skin_type ?? null, answers: data.quiz_answers ?? null };
    },
    async saveQuiz(answers, skinType) {
      const id = await uid();
      const { error } = await sb.from("profiles").update({ quiz_answers: answers, skin_type: skinType }).eq("id", id);
      if (error) fail(error);
    },
    async getLogs() {
      await uid();
      const { data, error } = await sb.from("burn_logs").select("day, result").order("day", { ascending: true });
      if (error) fail(error);
      return (data ?? []) as BurnLog[];
    },
    async saveLog(day, result) {
      const id = await uid();
      const { error } = await sb.from("burn_logs").upsert({ user_id: id, day, result }, { onConflict: "user_id,day" });
      if (error) fail(error);
    },
    async deleteAccount() {
      await uid();
      const { error } = await sb.rpc("delete_my_account");
      if (error) fail(error);
      await sb.auth.signOut();
    },
  };
}

// ------------------------------------------------------------------ phone only (backup)

type PhoneUser = { id: string; email: string; hash: string; firstName: string; skinType: number | null; answers: number[] | null; logs: BurnLog[] };
type PhoneDB = { users: Record<string, PhoneUser>; current: string | null };
const DB_KEY = "arena-phone-db";

function readDB(): PhoneDB {
  try {
    const d = JSON.parse(localStorage.getItem(DB_KEY) || "null");
    if (d && d.users) return d;
  } catch {}
  return { users: {}, current: null };
}
function writeDB(d: PhoneDB) {
  localStorage.setItem(DB_KEY, JSON.stringify(d));
}
async function hash(email: string, password: string): Promise<string> {
  const bytes = new TextEncoder().encode(email + ":" + password);
  const buf = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

function phoneStore(): Store {
  const me = () => {
    const d = readDB();
    const u = d.current ? d.users[d.current] : undefined;
    if (!u) throw new StoreError("noAccount");
    return { d, u };
  };
  return {
    mode: "phone",
    async getUser() {
      const d = readDB();
      const u = d.current ? d.users[d.current] : undefined;
      return u ? { id: u.id, email: u.email } : null;
    },
    async signUp(firstName, email, password) {
      const d = readDB();
      const key = email.trim().toLowerCase();
      if (d.users[key]) throw new StoreError("emailTaken");
      if (password.length < 6) throw new StoreError("weakPassword");
      d.users[key] = { id: crypto.randomUUID(), email: key, hash: await hash(key, password), firstName, skinType: null, answers: null, logs: [] };
      d.current = key;
      writeDB(d);
      return "signedIn";
    },
    async signIn(email, password) {
      const d = readDB();
      const key = email.trim().toLowerCase();
      const u = d.users[key];
      if (!u || u.hash !== (await hash(key, password))) throw new StoreError("badLogin");
      d.current = key;
      writeDB(d);
    },
    async signOut() {
      const d = readDB();
      d.current = null;
      writeDB(d);
    },
    async sendPasswordReset() {
      throw new StoreError("unknown");
    },
    async setNewPassword() {
      throw new StoreError("unknown");
    },
    async getProfile() {
      const { u } = me();
      return { firstName: u.firstName, skinType: u.skinType, answers: u.answers };
    },
    async saveQuiz(answers, skinType) {
      const { d, u } = me();
      u.answers = answers;
      u.skinType = skinType;
      writeDB(d);
    },
    async getLogs() {
      return [...me().u.logs].sort((a, b) => a.day.localeCompare(b.day));
    },
    async saveLog(day, result) {
      const { d, u } = me();
      u.logs = u.logs.filter((l) => l.day !== day).concat({ day, result });
      writeDB(d);
    },
    async deleteAccount() {
      const { d } = me();
      if (d.current) delete d.users[d.current];
      d.current = null;
      writeDB(d);
    },
  };
}

// ------------------------------------------------------------------ pick one

let store: Store | null = null;

export function getStore(): Store {
  if (store) return store;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  store = url && key ? cloudStore(createClient(url, key)) : phoneStore();
  return store;
}

// Today's date on this phone, as "YYYY-MM-DD" (local time, not UTC).
export function todayISO(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
