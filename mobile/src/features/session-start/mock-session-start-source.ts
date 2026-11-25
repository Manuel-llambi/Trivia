import {
  isMockFastMode,
  MOCK_FAST_MODE_SCENARIO,
  type MockFastModeScenario,
  mockFastNextSession,
} from '@/features/fast-mode/mock-fast-mode';

import { mockSessionIdFor } from './mock-session-id';
import { recordSessionOpened } from './mock-session-registry';
import type { SessionStartSource, StartSessionRequest, StartSessionResult } from './session-start-source';

/**
 * Temporary mock adapter until the Supabase backend exists. It ignores the match (it only
 * echoes it back) and, like the server, answers the same request id with the first result,
 * so a double tap or a retry never reserves twice. A started session is recorded as open in
 * the shared mock registry, so the Match detail offers to go back into it (H16). Tweak these
 * constants in Expo Go:
 * - MOCK_SESSION_START_SCENARIO:
 *   started (the session opens and the app goes to the first question),
 *   window-closed (the window closed before the tap: "Esta sesión ya cerró. No se movieron
 *   pulsos." and "Volver a la partida"),
 *   insufficient-pulsos (the total is above the bag: the server sends a bag of
 *   MOCK_SESSION_START_BAG, the chip and the kept amounts follow it and the error block shows;
 *   the next try opens the session).
 * - MOCK_SESSION_START_DELAY_MS: how long the button stays disabled while sending.
 * - MOCK_SESSION_START_FAIL: true to fail every send (2 silent retries, then the error block).
 * - MOCK_SESSION_START_FAIL_FIRST_ATTEMPTS: fail only the first N sends. 1 or 2 are absorbed
 *   by the automatic retries; 3 shows the error block once and "Reintentar" works.
 */
export type MockSessionStartScenario = 'started' | 'window-closed' | 'insufficient-pulsos';

export const MOCK_SESSION_START_SCENARIO: MockSessionStartScenario = 'started';
export const MOCK_SESSION_START_DELAY_MS = 800;
export const MOCK_SESSION_START_FAIL = false;
export const MOCK_SESSION_START_FAIL_FIRST_ATTEMPTS = 0;
export const MOCK_SESSION_START_BAG = 3;

type MockOptions = {
  scenario?: MockSessionStartScenario;
  delayMs?: number;
  fail?: boolean;
  failFirstAttempts?: number;
  bag?: number;
  fastModeScenario?: MockFastModeScenario;
};

function reservedOf({ stakes }: StartSessionRequest): number {
  return stakes.winSession + (stakes.atLeast?.amount ?? 0);
}

export function createMockSessionStartSource({
  scenario = MOCK_SESSION_START_SCENARIO,
  delayMs = MOCK_SESSION_START_DELAY_MS,
  fail = MOCK_SESSION_START_FAIL,
  failFirstAttempts = MOCK_SESSION_START_FAIL_FIRST_ATTEMPTS,
  bag = MOCK_SESSION_START_BAG,
  fastModeScenario = MOCK_FAST_MODE_SCENARIO,
}: MockOptions = {}): SessionStartSource {
  const answered = new Map<string, StartSessionResult>();
  let attempts = 0;
  let rejectedOnce = false;

  const resolve = (request: StartSessionRequest): StartSessionResult => {
    const { matchId } = request;
    if (scenario === 'window-closed') return { status: 'window-closed', matchId };
    const reserved = reservedOf(request);
    // Rejects once, then behaves like the server with the new bag.
    if (scenario === 'insufficient-pulsos' && (!rejectedOnce || reserved > bag)) {
      rejectedOnce = true;
      return { status: 'insufficient-pulsos', matchId, availablePulsos: bag };
    }
    const available = scenario === 'insufficient-pulsos' ? bag : 62;
    // One session per match and day; quick mode (H23): a new session per session number, right
    // after the previous one.
    const sessionId = isMockFastMode(matchId, fastModeScenario)
      ? mockSessionIdFor(matchId, mockFastNextSession(matchId))
      : mockSessionIdFor(matchId);
    recordSessionOpened(matchId, sessionId);
    return {
      status: 'started',
      matchId,
      sessionId,
      reservedPulsos: reserved,
      availablePulsos: Math.max(0, available - reserved),
    };
  };

  return {
    startSession: (request) => {
      attempts += 1;
      const shouldFail = fail || attempts <= failFirstAttempts;
      return new Promise<StartSessionResult>((done, reject) => {
        setTimeout(() => {
          if (shouldFail) {
            reject(new Error('Mock session start failure'));
            return;
          }
          const previous = answered.get(request.requestId);
          if (previous) {
            done(previous);
            return;
          }
          const result = resolve(request);
          answered.set(request.requestId, result);
          done(result);
        }, delayMs);
      });
    },
  };
}

export const mockSessionStartSource = createMockSessionStartSource();
