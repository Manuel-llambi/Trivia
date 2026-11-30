/**
 * Código (H7): pure helpers for the 6-digit code screen. The app never knows the right code, how
 * many attempts are left or when the code expires: it only cleans what the player types, draws the
 * boxes and formats the resend wait against the time the server sent (`resendAvailableAt`).
 */

import type { CodeFlow, VerifyCodeResult } from './verify-code-source';

/** The code is always 6 numeric digits (product rule, not configuration). */
export const CODE_LENGTH = 6;

export const CODE_TITLE = 'Revisá tu mail.';
export const CODE_FIELD_LABEL = 'Código de 6 dígitos';
export const ENTER_LABEL = 'Entrar';
export const RESEND_LABEL = 'Pedir otro código';
export const CHANGE_EMAIL_LABEL = 'Cambiar mail';
export const REQUEST_NEW_CODE_LABEL = 'Pedir un código nuevo';
export const MISMATCH_TITLE = 'Ese código no coincide';
/** D2 notice (H9, MVP case D): title and body split by the PO (C3). */
export const EXHAUSTED_TITLE = 'Hiciste demasiados intentos';
export const EXHAUSTED_BODY = 'Pedí un código nuevo para seguir.';
/** Expired notice (H12, MVP case E): title and body split by the PO (C3). */
export const EXPIRED_TITLE = 'Ese código venció';
export const EXPIRED_BODY = 'Pedí uno nuevo para seguir.';

/** Route params of `/code`: strings from the URL (H3 / H5 pass the server times as epoch ms). */
export type CodeParams = {
  email?: string | string[];
  flow?: string | string[];
  resendAvailableAt?: string | string[];
  expiresAt?: string | string[];
  /** Only when Código is resumed after reopening the app (H13): last attempts the server reported. */
  attemptsLeft?: string | string[];
};

export type CodeArrival = {
  email: string;
  flow: CodeFlow;
  /** `null` when missing or invalid: no wait line and "Pedir otro código" enabled. */
  resendAvailableAt: number | null;
  /**
   * Kept for H13 (reopening the app). The app never decides expiry by itself while online: the
   * expired notice (H12) only follows the server answer to a check.
   */
  expiresAt: number | null;
  /**
   * Resumed Código (H13): the last attempts the server reported, `null` when unknown. Only `0`
   * changes the screen (D2, locked); any other value opens the normal Código (PO, 30/11/2026).
   */
  attemptsLeft: number | null;
};

const parseTime = (value: CodeParams['resendAvailableAt']): number | null => {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return null;
  return Number(value);
};

/**
 * Reads the code screen params. An unknown `flow` falls back to `sign-in`: it never creates an
 * account by mistake (provisional, H7).
 */
export function parseCodeParams(params: CodeParams): CodeArrival {
  return {
    email: typeof params.email === 'string' ? params.email : '',
    flow: params.flow === 'sign-up' ? 'sign-up' : 'sign-in',
    resendAvailableAt: parseTime(params.resendAvailableAt),
    expiresAt: parseTime(params.expiresAt),
    attemptsLeft: parseTime(params.attemptsLeft),
  };
}

/** What H3 / H5 receive from the server when the code was mailed. */
export type CodeSent = { email: string; expiresAt: number; resendAvailableAt: number };

/** Params for `/code` after "Enviar código" (H3 / H5): the inverse of `parseCodeParams`. */
export function codeRouteParams(sent: CodeSent, flow: CodeFlow) {
  return {
    email: sent.email,
    flow,
    resendAvailableAt: String(sent.resendAvailableAt),
    expiresAt: String(sent.expiresAt),
  };
}

/**
 * Params for `/code` when the app reopens on a pending code (H13): the stored server times and,
 * once the server reported any, the attempts left.
 */
export function resumeCodeParams(pending: CodeSent & { flow: CodeFlow; attemptsLeft: number | null }) {
  const params = codeRouteParams(pending, pending.flow);
  return pending.attemptsLeft === null ? params : { ...params, attemptsLeft: String(pending.attemptsLeft) };
}

/** Keeps digits only (paste, keyboard autofill) and at most `CODE_LENGTH` of them. */
export function sanitizeCode(text: string): string {
  return text.replace(/\D/g, '').slice(0, CODE_LENGTH);
}

export function isCodeComplete(code: string): boolean {
  return /^\d+$/.test(code) && code.length === CODE_LENGTH;
}

/**
 * How the field behaves as a whole:
 * - `editing`: normal entry (H7).
 * - `loading`: waiting for the server; not editable, boxes keep the look they had (C15).
 * - `error`: the code did not match; editable, all boxes red (H8).
 * - `locked`: attempts exhausted or expired; not editable, all boxes red (H9, H12).
 */
export type CodeInputMode = 'editing' | 'loading' | 'error' | 'locked';

/** Look of a single box (component map H7, C13 and C14). */
export type CodeCellLook = 'idle' | 'active' | 'filled' | 'error';

export function isCodeEditable(mode: CodeInputMode): boolean {
  return mode === 'editing' || mode === 'error';
}

/**
 * Look of box `index` for the typed `code`. The active box is the next one to fill, only while the
 * field has focus; with 6 digits no box is active. `error` and `locked` paint every box red.
 */
export function codeCellLook(index: number, code: string, focused: boolean, mode: CodeInputMode): CodeCellLook {
  if (mode === 'error' || mode === 'locked') return 'error';
  if (index < code.length) return 'filled';
  // While loading nothing has focus, so the boxes keep their rest/filled look.
  if (mode === 'editing' && focused && index === code.length) return 'active';
  return 'idle';
}

/** Milliseconds until "Pedir otro código" is allowed, never negative. */
export function resendRemainingMs(resendAvailableAt: number, now: number): number {
  return Math.max(0, resendAvailableAt - now);
}

/** `m:ss`, rounding up so the line never shows 0:00 while the wait is still running. */
export function formatResendCountdown(remainingMs: number): string | null {
  if (remainingMs <= 0) return null;
  const totalSeconds = Math.ceil(remainingMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

/** The wait line, or `null` once the wait is over (the line disappears, H10). */
export function resendWaitText(remainingMs: number): string | null {
  const countdown = formatResendCountdown(remainingMs);
  return countdown === null ? null : `Podés pedir otro código en ${countdown}.`;
}

/** Screen readers hear the running wait at most this often (C17). */
export const RESEND_ANNOUNCE_INTERVAL_MS = 15_000;

/**
 * Whether the wait line should be announced now (polite, C17): when the wait starts
 * (`lastAnnouncedAt` is `null`) and then at most every 15 s while it runs. Nothing once it is over:
 * the line disappears and there is no text for that moment.
 */
export function shouldAnnounceCountdown(lastAnnouncedAt: number | null, now: number, remainingMs: number): boolean {
  if (remainingMs <= 0) return false;
  if (lastAnnouncedAt === null) return true;
  return now - lastAnnouncedAt >= RESEND_ANNOUNCE_INTERVAL_MS;
}

export type VerifyState = {
  /** A code is being checked: boxes `loading`, "Entrar" busy, back and links disabled (C15). */
  verifying: boolean;
  /** DS "Carga y error" block above "Entrar"; no attempt is spent and nothing turns red. */
  connectionError: boolean;
};

export const initialVerifyState: VerifyState = { verifying: false, connectionError: false };

/** Starts a check; a previous connection notice goes away while sending (same rule as H3). */
export function beginVerify(): VerifyState {
  return { verifying: true, connectionError: false };
}

/** The server answered (any answer): the screen reacts to the result, the field unlocks. */
export function finishVerify(): VerifyState {
  return initialVerifyState;
}

/** Connection failure: the typed digits stay and "Reintentar" sends them again. */
export function failVerify(): VerifyState {
  return { verifying: false, connectionError: true };
}

/**
 * Body of the "no coincide" notice (H8, MVP case C). `attemptsLeft` is the server count (1 to 4);
 * the app never shows 0: the fifth wrong code answers "attempts exhausted" instead (D2, H9).
 */
export function attemptsLeftText(attemptsLeft: number): string {
  const attempts = attemptsLeft === 1 ? 'Te queda 1 intento.' : `Te quedan ${attemptsLeft} intentos.`;
  return `Revisalo o pedí uno nuevo. ${attempts}`;
}

/**
 * Screen state driven by the server answer:
 * - `idle`: normal Código (H7), with "Entrar".
 * - `mismatch`: Código incorrecto (H8): red boxes, notice and "Pedir un código nuevo".
 * - `exhausted`: D2 (H9): red locked boxes with the last digits, notice and "Pedir un código nuevo".
 * - `expired`: the server said the code expired (H12): same layout as D2 with its own notice.
 */
export type CodeStatus =
  | { kind: 'idle' }
  | { kind: 'mismatch'; attemptsLeft: number }
  | { kind: 'exhausted' }
  | { kind: 'expired' };

export const initialCodeStatus: CodeStatus = { kind: 'idle' };

/**
 * First status of the screen. A resumed code with no attempts left opens in D2, locked, with empty
 * boxes (H13, PO punto 3: the digits are not stored). With attempts left it opens the normal Código,
 * with no notice: the attempts show on the next wrong code (PO, 30/11/2026).
 */
export function initialStatusFor(arrival: Pick<CodeArrival, 'attemptsLeft'>): CodeStatus {
  return arrival.attemptsLeft === 0 ? { kind: 'exhausted' } : initialCodeStatus;
}

/** Status after the server rejected the code. Each answer has its own status (H8, H9, H12). */
export function statusAfterRejection(result: Exclude<VerifyCodeResult, { status: 'signed-in' }>): CodeStatus {
  switch (result.status) {
    case 'mismatch':
      return { kind: 'mismatch', attemptsLeft: result.attemptsLeft };
    case 'attempts-exhausted':
      return { kind: 'exhausted' };
    case 'expired':
      return { kind: 'expired' };
  }
}

/**
 * Locked screens (D2 in H9, expired in H12): that code can never be sent again, so the boxes keep
 * the last digits in red, take no focus and the keyboard closes (C16).
 */
export function isLockedStatus(status: CodeStatus): boolean {
  return status.kind === 'exhausted' || status.kind === 'expired';
}

/**
 * Red screens (H8, H9, H12): red boxes and notice, "Pedir un código nuevo" as the main button,
 * "Cambiar mail" only in the footer and no "Puede tardar un minuto." (PO, 26/11/2026).
 */
export function isRedStatus(status: CodeStatus): boolean {
  return status.kind === 'mismatch' || isLockedStatus(status);
}

/**
 * Whether focus (and the keyboard) goes back to the boxes when a check or a failed new-code request
 * ends (C16). Not in D2 or expired: the boxes are locked and the keyboard stays closed (H9, H12).
 */
export function refocusesAfterRequest(status: CodeStatus): boolean {
  return !isLockedStatus(status);
}

/** Editing any digit clears the red and the notice: back to Código (H7). */
export function statusAfterEdit(): CodeStatus {
  return initialCodeStatus;
}

/**
 * A new code was mailed (H10): back to Código (H7) from any status, with empty boxes and the server
 * attempts restarted. A failed request keeps the status (and its boxes) as it was, so this is only
 * called on success.
 */
export function statusAfterResend(): CodeStatus {
  return initialCodeStatus;
}

/**
 * Mode of `CodeInput` for the screen state. While a new code is requested the boxes are not
 * editable (C15): a red screen stays red (`locked`, PO 30/11/2026) and the normal one keeps its look
 * (`loading`). D2 (H9) and expired (H12) are always `locked`: that code cannot be sent again.
 */
export function codeInputMode({
  verifying,
  resending,
  status,
}: {
  verifying: boolean;
  resending: boolean;
  status: CodeStatus;
}): CodeInputMode {
  if (isLockedStatus(status)) return 'locked';
  const red = status.kind === 'mismatch';
  if (resending) return red ? 'locked' : 'loading';
  if (verifying) return 'loading';
  return red ? 'error' : 'editing';
}
