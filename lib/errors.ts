import { StoreError } from "./store";
import type { Words } from "./i18n";

// Turns a save/login error into a friendly sentence.
export function errorText(t: Words, err: unknown): string {
  const code = err instanceof StoreError ? err.code : "unknown";
  const map: Record<string, string> = {
    badLogin: t.errBadLogin,
    emailTaken: t.errEmailTaken,
    weakPassword: t.errWeakPassword,
    network: t.errNetwork,
  };
  return map[code] ?? t.errUnknown;
}
