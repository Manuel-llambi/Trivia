import type { HistoryDay, MatchHistory, MatchHistorySource } from './match-history-source';

/**
 * Temporary mock adapter until the Supabase backend exists. It ignores the match id
 * (it only echoes it back) and returns the same scenario for every match.
 * Tweak these constants to preview each state of the "Historial" tab in Expo Go:
 * - MOCK_HISTORY_SCENARIO:
 *   reference (day 3, two played days, matches the Ranking reference match),
 *   empty (day 1 before playing: "Todavía no hay días anteriores"),
 *   first-day (day 1 already played, "ganar la sesión" still pending),
 *   unplayed (a missed day in the middle: "Día 2 · No jugaste"),
 *   out (expelled on day 3: the list starts with "Día 3 · Te quedaste sin pulsos"),
 *   mixed-nets (positive, negative, zero and singular nets, plus 0 and 1 correct answers),
 *   missed-today (H22: day 3 closed without playing, "Día 3 · No jugaste" first; pairs with
 *   the Match detail `closed`/`closing` scenarios),
 *   missed-several (H22: days 3 and 2 missed; pairs with the Match detail `missed-several`).
 * - MOCK_HISTORY_DELAY_MS: how long the loading skeleton stays on screen.
 * - MOCK_HISTORY_FAIL: true to show the error block (tap "Reintentar").
 * - MOCK_HISTORY_FAIL_FIRST_ATTEMPTS: fail only the first N calls, so retry succeeds afterwards.
 */
export type MockMatchHistoryScenario = 'reference' | 'empty' | 'first-day' | 'unplayed' | 'out' | 'mixed-nets' | 'missed-today' | 'missed-several';

export const MOCK_HISTORY_SCENARIO: MockMatchHistoryScenario = 'reference';
export const MOCK_HISTORY_DELAY_MS = 800;
export const MOCK_HISTORY_FAIL = false;
export const MOCK_HISTORY_FAIL_FIRST_ATTEMPTS = 0;

const QUESTIONS = 7;

const played = (
  day: number,
  topic: string,
  correctAnswers: number,
  net: number,
  sessionWinPending = false,
): HistoryDay => ({ kind: 'played', day, topic, correctAnswers, questionCount: QUESTIONS, net, sessionWinPending });

const SCENARIOS: Record<MockMatchHistoryScenario, HistoryDay[]> = {
  // Day 3 still to play (Ranking reference): days 2 and 1, net +24 overall like "Tu puesto".
  reference: [played(2, 'Historia', 5, 12), played(1, 'Geografía', 6, 12)],
  empty: [],
  'first-day': [played(1, 'Ciencia', 4, 6, true)],
  unplayed: [played(3, 'Cine', 6, 14), { kind: 'not-played', day: 2 }, played(1, 'Geografía', 5, 10)],
  out: [{ kind: 'out', day: 3 }, played(2, 'Historia', 2, -30), played(1, 'Geografía', 1, -40)],
  // Same match as `reference` once day 3 closed without playing: the net stays +24.
  'missed-today': [{ kind: 'not-played', day: 3 }, played(2, 'Historia', 5, 12), played(1, 'Geografía', 6, 12)],
  'missed-several': [{ kind: 'not-played', day: 3 }, { kind: 'not-played', day: 2 }, played(1, 'Geografía', 3, 0)],
  'mixed-nets': [
    played(4, 'Deportes', 7, 1),
    played(3, 'Música', 1, -1),
    played(2, 'Historia', 3, 0),
    played(1, 'Geografía', 0, -8),
  ],
};

type MockOptions = {
  scenario?: MockMatchHistoryScenario;
  delayMs?: number;
  fail?: boolean;
  failFirstAttempts?: number;
};

export function createMockMatchHistorySource({
  scenario = MOCK_HISTORY_SCENARIO,
  delayMs = MOCK_HISTORY_DELAY_MS,
  fail = MOCK_HISTORY_FAIL,
  failFirstAttempts = MOCK_HISTORY_FAIL_FIRST_ATTEMPTS,
}: MockOptions = {}): MatchHistorySource {
  let attempts = 0;

  return {
    getMatchHistory: (matchId) =>
      new Promise<MatchHistory>((resolve, reject) => {
        attempts += 1;
        const shouldFail = fail || attempts <= failFirstAttempts;
        setTimeout(() => {
          if (shouldFail) {
            reject(new Error('Mock match history source failure'));
            return;
          }
          resolve({ matchId, days: SCENARIOS[scenario] });
        }, delayMs);
      }),
  };
}

export const mockMatchHistorySource = createMockMatchHistorySource();
