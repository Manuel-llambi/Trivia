import { asyncStoragePendingCodeStore, asyncStorageSessionStore } from './async-storage-auth-stores';
import { setMockSessionServerState, type MockSessionServerState } from './mock-session-server';
import { mockVerifyCodeSource } from './mock-verify-code-source';
import { connectPendingCodeStore, restorePendingCode, type PendingCode } from './pending-code';
import type { PendingCodeStore } from './pending-code-store';
import type { SessionSource } from './session-source';
import type { SessionStore, StoredSession } from './session-store';
import { decideStartupRoute } from './startup-route';

/**
 * Frontend-only phase: simulated session on this device (H1, H13). Tweak MOCK_SESSION_SCENARIO in
 * Expo Go:
 * - 'stored' (default): what this device really stored. Signing in keeps the session and every code
 *   request keeps the pending code (`AsyncStorage`), so closing the app and opening it again shows
 *   the real H13 decision: Inicio, Código (D2 included) or Entrada.
 * - 'signed-in': a stored session (Inicio).
 * - 'signed-out': nothing stored (Entrada).
 * - 'pending-code': a sign-in code mailed just now, no attempts reported (Código).
 * - 'pending-code-exhausted': the same code after 0 attempts left (Código in D2, locked).
 * - 'pending-code-expired': a code past its server expiry (Entrada).
 * - 'session-closed': a stored session the server already voided; the home's first request
 *   answers so and the app opens Iniciar sesión with the mail and "Tu sesión se cerró."
 * - 'offline': a stored session with no connection: Inicio opens and each block shows the DS
 *   connection error with "Reintentar" (it keeps failing; the session is kept).
 *
 * Every scenario but 'stored' ignores what is stored; all of them write what happens next (a new
 * code, signing in). With 'stored', the server state is 'valid'.
 */
export type MockSessionScenario =
  | 'stored'
  | 'signed-in'
  | 'signed-out'
  | 'pending-code'
  | 'pending-code-exhausted'
  | 'pending-code-expired'
  | 'session-closed'
  | 'offline';

export const MOCK_SESSION_SCENARIO: MockSessionScenario = 'stored';

/** Account of the forced scenarios (normalized). */
const MOCK_ACCOUNT: StoredSession = { email: 'ya@mail.com' };
/** Server configuration echoed by the forced pending-code scenarios (10 min, 60 s). */
const MOCK_CODE_EXPIRY_MS = 10 * 60 * 1000;
const MOCK_RESEND_WAIT_MS = 60 * 1000;

type StoredData = { session: StoredSession | null; pending: PendingCode | null };

const mockPending = (now: number, overrides: Partial<PendingCode> = {}): PendingCode => ({
  email: MOCK_ACCOUNT.email,
  flow: 'sign-in',
  nickname: null,
  sentAt: now,
  expiresAt: now + MOCK_CODE_EXPIRY_MS,
  resendAvailableAt: now + MOCK_RESEND_WAIT_MS,
  attemptsLeft: null,
  ...overrides,
});

/** What each forced scenario pretends is stored, and how the server treats that session. */
function forcedData(scenario: Exclude<MockSessionScenario, 'stored'>, now: number): StoredData & { server: MockSessionServerState } {
  switch (scenario) {
    case 'signed-in':
      return { session: MOCK_ACCOUNT, pending: null, server: 'valid' };
    case 'signed-out':
      return { session: null, pending: null, server: 'valid' };
    case 'pending-code':
      return { session: null, pending: mockPending(now), server: 'valid' };
    case 'pending-code-exhausted':
      return { session: null, pending: mockPending(now, { attemptsLeft: 0 }), server: 'valid' };
    case 'pending-code-expired':
      return {
        session: null,
        pending: mockPending(now - MOCK_CODE_EXPIRY_MS - 1, { resendAvailableAt: now - 1 }),
        server: 'valid',
      };
    case 'session-closed':
      return { session: MOCK_ACCOUNT, pending: null, server: 'closed' };
    case 'offline':
      return { session: MOCK_ACCOUNT, pending: null, server: 'offline' };
  }
}

type MockOptions = {
  scenario?: MockSessionScenario;
  sessionStore?: SessionStore;
  pendingStore?: PendingCodeStore;
  now?: () => number;
};

export function createMockSessionSource({
  scenario = MOCK_SESSION_SCENARIO,
  sessionStore = asyncStorageSessionStore,
  pendingStore = asyncStoragePendingCodeStore,
  now = Date.now,
}: MockOptions = {}): SessionSource {
  return {
    getStartupRoute: async () => {
      const at = now();
      let data: StoredData;
      if (scenario === 'stored') {
        const [session, pending] = await Promise.all([sessionStore.load(), pendingStore.load()]);
        data = { session, pending };
        setMockSessionServerState('valid');
      } else {
        const forced = forcedData(scenario, at);
        data = forced;
        setMockSessionServerState(forced.server);
      }
      // The forms and Código read the pending code from memory; from now on each change is stored.
      restorePendingCode(data.pending);
      connectPendingCodeStore(pendingStore);
      const route = decideStartupRoute({ ...data, now: at });
      // The simulated server keeps counting the resumed code from the attempts it last reported.
      if (route.kind === 'code') mockVerifyCodeSource.resumeCode(route.pending.attemptsLeft);
      return route;
    },
    storeSession: async (session) => {
      setMockSessionServerState('valid');
      await sessionStore.save(session);
    },
    clearSession: () => sessionStore.clear(),
  };
}

export const mockSessionSource = createMockSessionSource();
