/**
 * Port for "Enviar código" in Iniciar sesión (H5). The app sends only the normalized mail; the
 * server decides everything else: whether the mail has an account (B2, H6), generating and mailing
 * the code, its expiry (10 min) and the resend wait (60 s). Signing in on a new phone does not
 * close the session on the others.
 */

export type SignInCodeRequest = {
  /** Trimmed and lowercased (`normalizeEmail`). */
  email: string;
};

/**
 * Server answer. A connection failure rejects the promise instead.
 * - `sent`: code generated and mailed. Times are epoch milliseconds set by the server; the app
 *   keeps `sentAt` to resume the code screen (H13).
 * - `no-account`: no account uses that mail (B2, H6). No code is sent.
 * - `email-not-sent`: the mail service refused or failed (send limit); no code is pending.
 */
export type SignInCodeResult =
  | { status: 'sent'; email: string; sentAt: number; expiresAt: number; resendAvailableAt: number }
  | { status: 'no-account'; email: string }
  | { status: 'email-not-sent' };

export interface SignInCodeSource {
  requestSignInCode(request: SignInCodeRequest): Promise<SignInCodeResult>;
}
