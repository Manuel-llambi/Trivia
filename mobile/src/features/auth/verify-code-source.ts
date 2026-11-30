/**
 * Port for checking the 6-digit code (H7). The app sends the normalized mail, the code as typed and
 * which form asked for it; the server decides everything else: whether the code matches, the
 * attempts left (5 per code), the expiry (10 min), and, in Crear cuenta, creating the account and
 * crediting the starting Pulsos ("Pulsos iniciales" ledger entry). The app never knows the code.
 */

/** Which form asked for the code: the account is created only in `sign-up`. */
export type CodeFlow = 'sign-up' | 'sign-in';

export type VerifyCodeRequest = {
  /** Trimmed and lowercased (`normalizeEmail`). */
  email: string;
  /** 6 digits (`sanitizeCode`). */
  code: string;
  flow: CodeFlow;
};

/**
 * Server answer. A connection failure rejects the promise instead (no attempt is spent).
 * - `signed-in`: valid code; the server created the session (and the account in `sign-up`).
 * - `mismatch`: wrong code (H8); `attemptsLeft` is the server count, stored by the app (H13).
 * - `attempts-exhausted`: no attempts left for this code (D2, H9).
 * - `expired`: the code is past its expiry (H12).
 */
export type VerifyCodeResult =
  | { status: 'signed-in' }
  | { status: 'mismatch'; attemptsLeft: number }
  | { status: 'attempts-exhausted' }
  | { status: 'expired' };

export interface VerifyCodeSource {
  verifyCode(request: VerifyCodeRequest): Promise<VerifyCodeResult>;
}
