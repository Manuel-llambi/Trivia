/**
 * Código, asking another code (H10): pure screen-state transitions and texts. The same action backs
 * "Pedir otro código" (normal Código) and "Pedir un código nuevo" (H8, H9, H12). The app never
 * decides the wait: it only draws it against `resendAvailableAt` from the server.
 *
 * Loading and the event notice follow the H3 rules (C4, C15), so the state shape and
 * `beginCodeRequest` / `failCodeRequest` are shared from `sign-up-code-request.ts`.
 */

import { resendRemainingMs, resendWaitText } from './code-entry';
import type { ResendCodeResult } from './resend-code-source';
import { initialCodeRequestState, type CodeRequestState, type EventNotice } from './sign-up-code-request';

export { beginCodeRequest as beginResend, failCodeRequest as failResend } from './sign-up-code-request';

export const RESEND_CONFIRMATION_TEXT = 'Te mandamos otro código.';
/** "Unos 3 segundos" (H10): a screen timing, not an economy value. */
export const RESEND_CONFIRMATION_MS = 3_000;

export type ResendState = CodeRequestState;
export const initialResendState: ResendState = initialCodeRequestState;

/**
 * After the server answered. `sent` clears everything (the screen goes back to Código, H7);
 * `email-not-sent` shows the red notice above the main button and keeps the previous code, its
 * attempts and the running (or finished) wait (PO, 26/11/2026).
 */
export function resolveResend(result: ResendCodeResult): ResendState {
  return result.status === 'sent' ? initialResendState : { sending: false, eventNotice: 'email-not-sent' };
}

/**
 * The single event notice of Código, right above the main button (C4, C5). Starting any request
 * removes the previous one, so at most one of the two sources is set; the verify connection error
 * wins only as a guard.
 */
export type CodeEventNotice = 'verify-connection' | 'resend-connection' | 'email-not-sent' | null;

export function visibleEventNotice(verifyConnectionError: boolean, resendNotice: EventNotice): CodeEventNotice {
  if (verifyConnectionError) return 'verify-connection';
  if (resendNotice === 'connection') return 'resend-connection';
  return resendNotice;
}

/** Whether the "Te mandamos otro código." confirmation is still on screen. */
export function isConfirming(confirmationUntil: number | null, now: number): boolean {
  return confirmationUntil !== null && now < confirmationUntil;
}

/**
 * The line under the boxes: the confirmation for about 3 s after a resend, then the running wait,
 * or `null` once the wait is over (the line disappears).
 */
export function resendLineText(now: number, resendAvailableAt: number, confirmationUntil: number | null): string | null {
  if (isConfirming(confirmationUntil, now)) return RESEND_CONFIRMATION_TEXT;
  return resendWaitText(resendRemainingMs(resendAvailableAt, now));
}
