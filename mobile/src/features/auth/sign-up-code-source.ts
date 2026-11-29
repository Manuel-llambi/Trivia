/**
 * Port for "Enviar código" in Crear cuenta (H3). The app sends the nickname as typed and the
 * normalized mail; the server decides everything else: whether the mail already has an account,
 * whether the nickname is free (ignoring case), generating and mailing the code, its expiry
 * (10 min) and the resend wait (60 s). The account is created only when the code is validated (H7).
 */

export type SignUpCodeRequest = {
  /** As typed by the player. */
  nickname: string;
  /** Trimmed and lowercased (`normalizeEmail`). */
  email: string;
};

/**
 * Server answer. A connection failure rejects the promise instead.
 * - `sent`: code generated and mailed. Times are epoch milliseconds set by the server; the app
 *   keeps `sentAt` to resume the code screen (H13).
 * - `email-has-account`: the mail already has an account (A2, H4). Wins over a taken nickname,
 *   because the typed nickname is discarded.
 * - `nickname-taken`: another player uses that nickname (ignoring case).
 * - `email-not-sent`: the mail service refused or failed (send limit); no code is pending.
 */
export type SignUpCodeResult =
  | { status: 'sent'; email: string; sentAt: number; expiresAt: number; resendAvailableAt: number }
  | { status: 'email-has-account'; email: string }
  | { status: 'nickname-taken' }
  | { status: 'email-not-sent' };

export interface SignUpCodeSource {
  requestSignUpCode(request: SignUpCodeRequest): Promise<SignUpCodeResult>;
}
