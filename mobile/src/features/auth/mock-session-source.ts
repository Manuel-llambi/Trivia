import type { InitialRoute, SessionSource } from './session-source';

/**
 * Frontend-only phase: simulated stored session (H1). The full decision (pending code, expired
 * session) belongs to H13.
 *
 * - 'signed-in': opens the home, as before H1 (default, so the match flow stays reachable).
 * - 'signed-out': opens the welcome screen (Entrada).
 */
export type MockSessionScenario = 'signed-in' | 'signed-out';

export const MOCK_SESSION_SCENARIO: MockSessionScenario = 'signed-out';

const ROUTES: Record<MockSessionScenario, InitialRoute> = {
  'signed-in': 'home',
  'signed-out': 'welcome',
};

export const mockSessionSource: SessionSource = {
  getInitialRoute: () => Promise.resolve(ROUTES[MOCK_SESSION_SCENARIO]),
};
