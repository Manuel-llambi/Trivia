import { SESSION_CLOSED_REASON } from './sign-in-form';

/**
 * The server said the session no longer works (expired or voided; H13). Data ports reject with it
 * so the screen can send the player to Iniciar sesión. Only this explicit answer closes the
 * session: a connection failure never does (it shows the DS connection error instead).
 */
export class SessionClosedError extends Error {
  constructor() {
    super('Session closed by the server');
    this.name = 'SessionClosedError';
  }
}

export function isSessionClosedError(error: unknown): error is SessionClosedError {
  return error instanceof SessionClosedError;
}

/**
 * Iniciar sesión with the neutral "Tu sesión se cerró." notice and, when the app kept it, the
 * account mail (H13; implementer, punto 12: without a mail the field stays empty and the notice
 * shows anyway).
 */
export function sessionClosedSignInHref(email: string | null) {
  const params = email ? { email, reason: SESSION_CLOSED_REASON } : { reason: SESSION_CLOSED_REASON };
  return { pathname: '/sign-in' as const, params };
}
