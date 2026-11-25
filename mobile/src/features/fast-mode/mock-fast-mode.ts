import { completedSessionCountFor, sessionStatusFor } from '@/features/session-start/mock-session-registry';

/**
 * Temporary stand-in for the server configuration of the admin-only quick mode (H23) until the
 * Supabase backend exists. The admin marks a match as quick when creating it (server config,
 * no control in the app, PO 23/11/2026); the app only reads the flag the server sends. The mock
 * adapters (home cards, Match detail, topic draw, session start, Day summary, match end) read
 * this module, so a quick match behaves the same on every screen:
 * - MOCK_FAST_MODE_SCENARIO:
 *   off (default: no quick match),
 *   on ("Trivia de los viernes" is a quick match: "MODO RÁPIDO" chip and "Sesión N de 5"; play
 *     its session to the end, the Day summary says "Descubrir tema" and opens the next draw, and
 *     so on until session 5, whose summary goes back with "Ver partida").
 * - MOCK_FAST_MODE_FIRST_SESSION: the session the quick match is in when the app opens (3, like
 *   the reference "Día 3 de 5", so sessions 3, 4 and 5 can be played in a row).
 * Nothing here moves Pulsos or decides a topic: it only numbers the sessions like the server.
 */
export type MockFastModeScenario = 'off' | 'on';

export const MOCK_FAST_MODE_SCENARIO: MockFastModeScenario = 'off';
export const MOCK_FAST_MODE_MATCH_ID = 'match-viernes';
export const MOCK_FAST_MODE_FIRST_SESSION = 3;
/** Sessions per match (configuration; 5 in the MVP). */
export const MOCK_FAST_MODE_TOTAL_SESSIONS = 5;

/** Whether the mock server reports `matchId` as a quick match. */
export function isMockFastMode(matchId: string, scenario: MockFastModeScenario = MOCK_FAST_MODE_SCENARIO): boolean {
  return scenario === 'on' && matchId === MOCK_FAST_MODE_MATCH_ID;
}

/**
 * Where a quick match stands for the player, as the server would report it:
 * - `session`: the session shown ("Sesión N de 5"): the one just played when `played`, otherwise
 *   the one to play (or being played);
 * - `played`: the player finished `session` and has not started the next one;
 * - `nextSessionReady`: after a played session, the next one can be drawn right away (false
 *   after the last session: the match resolves when everyone finishes).
 */
export type MockFastProgress = {
  session: number;
  totalSessions: number;
  played: boolean;
  nextSessionReady: boolean;
};

export function mockFastProgress(matchId: string): MockFastProgress {
  const completed = completedSessionCountFor(matchId);
  const played = sessionStatusFor(matchId)?.status === 'complete';
  const session = MOCK_FAST_MODE_FIRST_SESSION + completed - (played ? 1 : 0);
  return {
    session,
    totalSessions: MOCK_FAST_MODE_TOTAL_SESSIONS,
    played,
    nextSessionReady: played && session < MOCK_FAST_MODE_TOTAL_SESSIONS,
  };
}

/** Number of the session the server would open next for `matchId` (none open right now). */
export function mockFastNextSession(matchId: string): number {
  return MOCK_FAST_MODE_FIRST_SESSION + completedSessionCountFor(matchId);
}

/**
 * Quick mode opens one session per session number, so each one has its own id (the normal
 * `mock-session-<matchId>` of the session start mock plus the number).
 */
export function mockFastSessionIdFor(matchId: string, session: number): string {
  return `mock-session-${matchId}-session-${session}`;
}

/** Session number carried by a quick mode session id; null for a normal one. */
export function mockFastSessionNumberOf(sessionId: string): number | null {
  const match = /-session-(\d+)$/.exec(sessionId);
  return match ? Number(match[1]) : null;
}

/**
 * Key of the topic reveal: the server remembers one reveal per session. A normal match has one
 * session per day (the match id is enough); a quick match draws a new topic per session.
 */
export function mockTopicRevealKey(matchId: string, scenario: MockFastModeScenario = MOCK_FAST_MODE_SCENARIO): string {
  return isMockFastMode(matchId, scenario) ? `${matchId}#${mockFastNextSession(matchId)}` : matchId;
}

/**
 * Whether the last session of `matchId` is complete (H19 `after-session` end): for a quick match,
 * only once session 5 is played; for a normal match, today's session.
 */
export function mockFinalSessionComplete(matchId: string, scenario: MockFastModeScenario = MOCK_FAST_MODE_SCENARIO): boolean {
  if (!isMockFastMode(matchId, scenario)) return sessionStatusFor(matchId)?.status === 'complete';
  const progress = mockFastProgress(matchId);
  return progress.played && progress.session >= progress.totalSessions;
}
