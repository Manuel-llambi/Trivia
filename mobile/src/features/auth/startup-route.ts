/**
 * Where the app opens (H13). Fixed order, decided locally without waiting for the server:
 * 1. a stored session opens the home (Inicio);
 * 2. otherwise a pending code whose server expiry has not passed opens Código in its stored state
 *    (D2 when the server reported 0 attempts), with or without connection;
 * 3. otherwise Entrada.
 *
 * The app does not decide whether the session is still valid: if the server voided it, the next
 * data request answers so and the player goes to Iniciar sesión (`session-closed.ts`).
 * The expiry is the `expiresAt` the server sent with the code, so no 10-minute value lives in the
 * app (PO, 30/11/2026).
 */

import { resumeCodeParams } from './code-entry';
import type { PendingCode } from './pending-code';
import { sessionClosedSignInHref } from './session-closed';
import type { StoredSession } from './session-store';

export type StartupRoute =
  | { kind: 'home'; session: StoredSession }
  | { kind: 'code'; pending: PendingCode }
  | { kind: 'welcome' };

export function decideStartupRoute({
  session,
  pending,
  now,
}: {
  session: StoredSession | null;
  pending: PendingCode | null;
  now: number;
}): StartupRoute {
  if (session !== null) return { kind: 'home', session };
  if (pending !== null && now < pending.expiresAt) return { kind: 'code', pending };
  return { kind: 'welcome' };
}

/**
 * The first screen without a session:
 * - `welcome`: Entrada (H1);
 * - `code`: Código resumed after reopening the app (H13);
 * - `session-closed`: Iniciar sesión with the notice, after the server closed the session (H13).
 */
export type SignedOutDestination =
  | { kind: 'welcome' }
  | { kind: 'code'; pending: PendingCode }
  | { kind: 'session-closed'; email: string | null };

/** Route the game screens redirect to while there is no session (each becomes the stack root). */
export function signedOutHref(destination: SignedOutDestination) {
  switch (destination.kind) {
    case 'welcome':
      return { pathname: '/welcome' as const };
    case 'code':
      return { pathname: '/code' as const, params: resumeCodeParams(destination.pending) };
    case 'session-closed':
      return sessionClosedSignInHref(destination.email);
  }
}
