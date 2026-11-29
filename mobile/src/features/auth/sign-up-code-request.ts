import type { SignUpCodeResult } from './sign-up-code-source';

/**
 * Crear cuenta, "Enviar código" (H3): pure screen-state transitions for the code request.
 * One event notice per screen, above "Enviar código": the latest replaces the previous one
 * (consistency report C4). Field errors and A2 (H4) live elsewhere.
 */

export const NICKNAME_TAKEN_ERROR = 'Ese apodo ya está en uso. Probá con otro.';
export const EMAIL_NOT_SENT_TITLE = 'No pudimos mandarte el código';
export const EMAIL_NOT_SENT_BODY = 'Probá de nuevo en unos minutos.';
export const CONNECTION_ERROR_MESSAGE = 'No pudimos conectarnos. Revisá tu conexión y probá de nuevo.';
export const RETRY_LABEL = 'Reintentar';

/** `email-not-sent` is the red `InlineNotice`; `connection` is the DS "Carga y error" block. */
export type EventNotice = 'email-not-sent' | 'connection' | null;

export type CodeRequestState = {
  /** A request is in flight: button `busy`, fields, back and links disabled (C15). */
  sending: boolean;
  eventNotice: EventNotice;
};

/** What the screen must do after the answer, besides showing `state`. */
export type CodeRequestOutcome = 'code-sent' | 'email-has-account' | 'nickname-taken' | 'stay';

export const initialCodeRequestState: CodeRequestState = { sending: false, eventNotice: null };

/**
 * Starts a request. The previous event notice is removed while sending (provisional: the notice
 * describes the failed attempt, and the new answer will put its own notice if it fails again).
 */
export function beginCodeRequest(): CodeRequestState {
  return { sending: true, eventNotice: null };
}

export function resolveCodeRequest(result: SignUpCodeResult): { state: CodeRequestState; outcome: CodeRequestOutcome } {
  switch (result.status) {
    case 'sent':
      return { state: initialCodeRequestState, outcome: 'code-sent' };
    case 'email-has-account':
      return { state: initialCodeRequestState, outcome: 'email-has-account' };
    case 'nickname-taken':
      return { state: initialCodeRequestState, outcome: 'nickname-taken' };
    case 'email-not-sent':
      return { state: { sending: false, eventNotice: 'email-not-sent' }, outcome: 'stay' };
  }
}

/** Connection failure: the typed data stays and "Reintentar" sends again. */
export function failCodeRequest(): CodeRequestState {
  return { sending: false, eventNotice: 'connection' };
}
