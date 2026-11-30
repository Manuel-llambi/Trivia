import type { SignInCodeResult } from './sign-in-code-source';
import { initialCodeRequestState, type CodeRequestState } from './sign-up-code-request';

/**
 * Iniciar sesión, "Enviar código" (H5): pure screen-state transitions for the code request. Same
 * event notice slot and loading rules as Crear cuenta (H3, C4, C15), so `beginCodeRequest`,
 * `failCodeRequest` and the notice texts are shared from `sign-up-code-request.ts`.
 */

/** What the screen must do after the answer, besides showing `state`. */
export type SignInCodeRequestOutcome = 'code-sent' | 'no-account' | 'stay';

export function resolveSignInCodeRequest(result: SignInCodeResult): {
  state: CodeRequestState;
  outcome: SignInCodeRequestOutcome;
} {
  switch (result.status) {
    case 'sent':
      return { state: initialCodeRequestState, outcome: 'code-sent' };
    case 'no-account':
      return { state: initialCodeRequestState, outcome: 'no-account' };
    case 'email-not-sent':
      return { state: { sending: false, eventNotice: 'email-not-sent' }, outcome: 'stay' };
  }
}
