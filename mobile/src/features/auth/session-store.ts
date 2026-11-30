/**
 * Port: the account session kept on the device (H13). The server issues, renews and voids it; the
 * app only keeps it and shows it.
 *
 * Frontend-only phase: the stored session is a marker plus the account mail (to prefill Iniciar
 * sesión when it closes), with no token. When Supabase is connected the real session must be
 * stored encrypted: key in `expo-secure-store`, encrypted session in `AsyncStorage` (PO, 26/11/2026).
 */
export type StoredSession = {
  /** Normalized account mail. */
  email: string;
};

export interface SessionStore {
  /** `null` when nothing is stored or the stored data cannot be read. */
  load(): Promise<StoredSession | null>;
  save(session: StoredSession): Promise<void>;
  clear(): Promise<void>;
}

/** Version of the stored shape; anything else reads as no session (Entrada). */
const STORED_VERSION = 1;

export function serializeStoredSession(session: StoredSession): string {
  return JSON.stringify({ v: STORED_VERSION, email: session.email });
}

export function parseStoredSession(raw: string | null): StoredSession | null {
  if (raw === null) return null;
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== 'object' || data === null) return null;
    const value = data as Record<string, unknown>;
    if (value.v !== STORED_VERSION || typeof value.email !== 'string' || value.email === '') return null;
    return { email: value.email };
  } catch {
    return null;
  }
}
