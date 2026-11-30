/**
 * The code waiting to be typed (H11): which mail and form asked for it and when the server allows
 * another one (`resendAvailableAt`, epoch ms). Coming back from Código without changing the mail and
 * pressing "Enviar código" again is a resend ruled by the 60 s wait (H10): while it runs the button
 * is disabled with "Podés pedir otro código en m:ss."; once it is over the same mail goes through
 * the resend port and opens Código. The app never decides the wait: it only reads the server time.
 *
 * Kept in memory for this app run and written through to a `PendingCodeStore` (H13), so closing
 * the app and opening it again resumes Código while the server expiry has not passed, with the last
 * attempts the server reported (D2 included; PO, 26/11/2026).
 */

import type { PendingCodeStore } from './pending-code-store';
import { normalizeEmail } from './sign-up-form';
import type { CodeFlow, VerifyCodeResult } from './verify-code-source';

export type PendingCode = {
  /** Normalized mail the code was mailed to. */
  email: string;
  flow: CodeFlow;
  /**
   * Crear cuenta: nickname sent with the code (as sent). `null` in Iniciar sesión, or when Código
   * was opened without a form send (resumed or by link).
   */
  nickname: string | null;
  /** Server time when the code was mailed (epoch ms). */
  sentAt: number;
  /** Server time when the code stops working (epoch ms). Decides resuming Código (H13). */
  expiresAt: number;
  /** Server time when another code may be asked (epoch ms). */
  resendAvailableAt: number;
  /**
   * Last attempts left the server reported for this code; `null` while it reported none (a fresh
   * code). `0` is D2 (H9). The app never counts them: it only keeps the last answer (H13).
   */
  attemptsLeft: number | null;
};

/** Server times of a mailed code (H3, H5, H10). */
export type CodeSentTimes = {
  email: string;
  sentAt: number;
  expiresAt: number;
  resendAvailableAt: number;
};

/** What "Enviar código" does in a form (H11). */
export type FormSendAction =
  /** Same mail and form as the pending code, wait still running: nothing is sent. */
  | 'wait'
  /** Same mail, form and nickname, wait over: resend through the H10 port. */
  | 'resend'
  /** Anything else: a new H3 / H5 request (a changed nickname is checked again, PO 30/11/2026). */
  | 'request';

export type FormSendAttempt = {
  flow: CodeFlow;
  /** As typed or normalized; compared normalized. */
  email: string;
  /** Crear cuenta: nickname as it would be sent. `null` in Iniciar sesión. */
  nickname: string | null;
};

/** Whether the form is about to ask again for the pending code's mail, from the same form. */
export function sharesPendingMail(pending: PendingCode | null, flow: CodeFlow, email: string): pending is PendingCode {
  return pending !== null && pending.flow === flow && pending.email === normalizeEmail(email);
}

/**
 * Decides "Enviar código" in Crear cuenta or Iniciar sesión. The wait applies to the mail even if
 * only the nickname changed (PO, 30/11/2026); after it, a changed nickname is a new H3 request.
 */
export function formSendAction(pending: PendingCode | null, attempt: FormSendAttempt, now: number): FormSendAction {
  if (!sharesPendingMail(pending, attempt.flow, attempt.email)) return 'request';
  if (now < pending.resendAvailableAt) return 'wait';
  if (attempt.flow === 'sign-up' && attempt.nickname !== pending.nickname) return 'request';
  return 'resend';
}

/**
 * Pending code after a form send (H3, H5): a new code, so the server times are the new ones and no
 * attempts are known yet (each send voids the previous code; PO, preg. 21).
 */
export function pendingAfterSend(sent: CodeSentTimes & { flow: CodeFlow; nickname: string | null }): PendingCode {
  return {
    email: normalizeEmail(sent.email),
    flow: sent.flow,
    nickname: sent.nickname,
    sentAt: sent.sentAt,
    expiresAt: sent.expiresAt,
    resendAvailableAt: sent.resendAvailableAt,
    attemptsLeft: null,
  };
}

/**
 * Pending code after a resend (from Código or from the form): the new server times for the same
 * mail and form, keeping the nickname; attempts start again with the new code. A resend for another
 * mail or form starts a pending code of its own.
 */
export function pendingAfterResend(pending: PendingCode | null, sent: CodeSentTimes & { flow: CodeFlow }): PendingCode {
  const nickname = sharesPendingMail(pending, sent.flow, sent.email) ? pending.nickname : null;
  return pendingAfterSend({ ...sent, nickname });
}

/**
 * Pending code after the server answered a check of `request` (H13, PO punto 3): keeps the attempts
 * it reported (`0` once exhausted, D2). Signing in leaves nothing pending. An expired answer keeps
 * the pending code as it was: its stored expiry is already past, so it is not resumed. An answer for
 * another mail or form leaves the pending code untouched.
 */
export function pendingAfterVerify(
  pending: PendingCode | null,
  request: { email: string; flow: CodeFlow },
  result: VerifyCodeResult,
): PendingCode | null {
  if (result.status === 'signed-in') return null;
  if (!sharesPendingMail(pending, request.flow, request.email)) return pending;
  if (result.status === 'mismatch') return { ...pending, attemptsLeft: result.attemptsLeft };
  if (result.status === 'attempts-exhausted') return { ...pending, attemptsLeft: 0 };
  return pending;
}

/** Version of the stored shape; anything else reads as nothing pending. */
const STORED_VERSION = 1;

export function serializePendingCode(pending: PendingCode): string {
  return JSON.stringify({ v: STORED_VERSION, ...pending });
}

const isTime = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);

/** Reads a stored pending code. Missing, broken or older data is "nothing pending" (Entrada). */
export function parsePendingCode(raw: string | null): PendingCode | null {
  if (raw === null) return null;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof data !== 'object' || data === null) return null;
  const value = data as Record<string, unknown>;
  if (value.v !== STORED_VERSION) return null;
  if (typeof value.email !== 'string' || value.email === '') return null;
  if (value.flow !== 'sign-up' && value.flow !== 'sign-in') return null;
  if (value.nickname !== null && typeof value.nickname !== 'string') return null;
  if (!isTime(value.sentAt) || !isTime(value.expiresAt) || !isTime(value.resendAvailableAt)) return null;
  const attemptsLeft = value.attemptsLeft;
  if (attemptsLeft !== null && !(Number.isInteger(attemptsLeft) && (attemptsLeft as number) >= 0)) return null;
  return {
    email: value.email,
    flow: value.flow,
    nickname: value.nickname,
    sentAt: value.sentAt,
    expiresAt: value.expiresAt,
    resendAvailableAt: value.resendAvailableAt,
    attemptsLeft: attemptsLeft as number | null,
  };
}

let current: PendingCode | null = null;
let store: PendingCodeStore | null = null;

/** Where each change is written (H13). Without a store the pending code only lives in memory. */
export function connectPendingCodeStore(next: PendingCodeStore | null): void {
  store = next;
}

/** At app start: the pending code read from the store, without writing it back. */
export function restorePendingCode(pending: PendingCode | null): void {
  current = pending;
}

export function getPendingCode(): PendingCode | null {
  return current;
}

export function setPendingCode(pending: PendingCode | null): void {
  current = pending;
  if (store === null) return;
  // A failed write only loses the resume after closing the app; the screen keeps working.
  (pending === null ? store.clear() : store.save(pending)).catch(() => {});
}

/** The session opened: nothing is pending anymore. */
export function clearPendingCode(): void {
  setPendingCode(null);
}
