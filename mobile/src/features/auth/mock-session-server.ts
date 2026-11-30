import { SessionClosedError } from './session-closed';

/**
 * Frontend-only phase: how the simulated server treats the stored session on each data request
 * (H13). Set by `mock-session-source.ts` from its scenario; the data mocks that check it (the home
 * header and match cards) reject like the server would.
 * - 'valid': requests answer normally.
 * - 'closed': requests answer "session closed" (expired or voided): the app goes to Iniciar sesión.
 * - 'offline': requests fail with a connection error; the session is kept.
 *
 * Signing in again with a code sets it back to 'valid'.
 */
export type MockSessionServerState = 'valid' | 'closed' | 'offline';

let state: MockSessionServerState = 'valid';

export function setMockSessionServerState(next: MockSessionServerState): void {
  state = next;
}

/** The error a data request gets from the simulated server, or `null` when it answers normally. */
export function mockSessionServerError(): Error | null {
  if (state === 'closed') return new SessionClosedError();
  if (state === 'offline') return new Error('Mock session server: no connection');
  return null;
}
