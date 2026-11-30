/**
 * Port for asking another code from the code screen (H10): "Pedir otro código" and "Pedir un código
 * nuevo" (H8, H9, H12). The app sends only the normalized mail and which form asked for the first
 * code; the server decides everything else: whether the resend wait (60 s) is over, generating and
 * mailing the new code, voiding the previous one and restarting the attempts (5) and the expiry
 * (10 min). In Crear cuenta the server keeps the nickname from the first send: it is not sent again.
 *
 * It is a port of its own (not the H3 / H5 ones): Crear cuenta would need the nickname and re-check
 * it, and Iniciar sesión would answer "no account" for a mail that is still signing up.
 */

import type { CodeFlow } from './verify-code-source';

export type ResendCodeRequest = {
  /** Trimmed and lowercased (`normalizeEmail`). */
  email: string;
  flow: CodeFlow;
};

/**
 * Server answer. A connection failure rejects the promise instead (the wait does not restart).
 * - `sent`: new code mailed; the previous one no longer works. Times are epoch milliseconds set by
 *   the server; the app keeps `sentAt` to resume the code screen (H13).
 * - `email-not-sent`: the mail service refused or failed (send limit); the previous code still
 *   works with the attempts it had and the wait does not restart (PO, 26/11/2026).
 *
 * A "not yet" answer (wait still running) is out of the MVP (PO, 30/11/2026).
 */
export type ResendCodeResult =
  | { status: 'sent'; email: string; sentAt: number; expiresAt: number; resendAvailableAt: number }
  | { status: 'email-not-sent' };

export interface ResendCodeSource {
  resendCode(request: ResendCodeRequest): Promise<ResendCodeResult>;
}
