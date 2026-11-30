/**
 * The code waiting to be typed (H11): which mail and form asked for it and when the server allows
 * another one (`resendAvailableAt`, epoch ms). Coming back from Código without changing the mail and
 * pressing "Enviar código" again is a resend ruled by the 60 s wait (H10): while it runs the button
 * is disabled with "Podés pedir otro código en m:ss."; once it is over the same mail goes through
 * the resend port and opens Código. The app never decides the wait: it only reads the server time.
 *
 * Kept in memory for this app run. Storing it to resume Código after closing the app is H13.
 */

import { normalizeEmail } from './sign-up-form';
import type { CodeFlow } from './verify-code-source';

export type PendingCode = {
  /** Normalized mail the code was mailed to. */
  email: string;
  flow: CodeFlow;
  /**
   * Crear cuenta: nickname sent with the code (as sent). `null` in Iniciar sesión, or when Código
   * was opened without a form send (resumed or by link).
   */
  nickname: string | null;
  /** Server time when another code may be asked (epoch ms). */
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
 * Pending code after a resend (from Código or from the form): the new server wait for the same mail
 * and form, keeping the nickname. A resend for another mail or form starts a pending code of its own.
 */
export function pendingAfterResend(
  pending: PendingCode | null,
  sent: { email: string; flow: CodeFlow; resendAvailableAt: number },
): PendingCode {
  if (sharesPendingMail(pending, sent.flow, sent.email)) return { ...pending, resendAvailableAt: sent.resendAvailableAt };
  return { email: normalizeEmail(sent.email), flow: sent.flow, nickname: null, resendAvailableAt: sent.resendAvailableAt };
}

let current: PendingCode | null = null;

export function getPendingCode(): PendingCode | null {
  return current;
}

export function setPendingCode(pending: PendingCode | null): void {
  current = pending;
}

/** The session opened: nothing is pending anymore. */
export function clearPendingCode(): void {
  current = null;
}
