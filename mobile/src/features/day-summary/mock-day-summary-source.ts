import {
  isMockFastMode,
  MOCK_FAST_MODE_FIRST_SESSION,
  MOCK_FAST_MODE_SCENARIO,
  type MockFastModeScenario,
  MOCK_FAST_MODE_TOTAL_SESSIONS,
} from '@/features/fast-mode/mock-fast-mode';
import type { RankingEntry } from '@/features/match-detail/match-detail-source';
import { parseMockSessionId } from '@/features/session-start/mock-session-id';
import { matchIdForSession } from '@/features/session-start/mock-session-registry';

import type { DaySummary, DaySummarySource } from './day-summary-source';

/**
 * Temporary mock adapter until the Supabase backend exists. It plays the server with fixed
 * values: it ignores the answers given in the question screen and the stakes saved in the
 * topic screen (it only echoes the session id back). Tweak these constants in Expo Go:
 * - MOCK_SUMMARY_SCENARIO:
 *   reference (day 3 of 5, 5 of 7, "al menos 5" reached +5, "ganar la sesión" pending, +9 today),
 *   won ("ganar la sesión" already settled: won, +22),
 *   lost (4 of 7: "al menos 6" missed -5 and "ganar la sesión" lost -5, -13 today),
 *   even (nothing moved: "0 pulsos" today, "sin cambios" in "Tu puesto"),
 *   refunded (fewer than 2 players played: the "ganar la sesión" stake went back),
 *   no-stakes (no confidence on the topic: only correct answers, net and bag),
 *   final-day (day 5 of 5: "Los resultados salen cuando todos terminen."),
 *   quick (admin quick mode, H23: the button reads "Descubrir tema" and opens the next draw).
 *   H23: with `MOCK_FAST_MODE_SCENARIO = 'on'` (in `mock-fast-mode.ts`), a session of the quick
 *   match turns any scenario into quick mode with its session number ("Sesión 4 de 5"); the
 *   summary of session 5 is the last one (the notice, and "Ver partida" instead of "Descubrir
 *   tema"). The figures stay the scenario's.
 * - MOCK_SUMMARY_DELAY_MS: how long the loading skeleton stays on screen.
 * - MOCK_SUMMARY_FAIL: true to show the error block (tap "Reintentar").
 * - MOCK_SUMMARY_FAIL_FIRST_ATTEMPTS: fail only the first N calls, so retry succeeds afterwards.
 */
export type MockDaySummaryScenario =
  | 'reference'
  | 'won'
  | 'lost'
  | 'even'
  | 'refunded'
  | 'no-stakes'
  | 'final-day'
  | 'quick';

export const MOCK_SUMMARY_SCENARIO: MockDaySummaryScenario = 'reference';
export const MOCK_SUMMARY_DELAY_MS = 800;
export const MOCK_SUMMARY_FAIL = false;
export const MOCK_SUMMARY_FAIL_FIRST_ATTEMPTS = 0;

const active = { kind: 'active' } as const;

/** Ranking after day 3 of the Match detail reference, with my bag and correct answers. */
function ranking(myBag: number, myCorrect: number): RankingEntry[] {
  const others: Omit<RankingEntry, 'position'>[] = [
    { participantId: 'participant-1', name: 'Sofía', initials: 'SO', tone: 'sun', correctAnswers: 17, bag: 128, isMe: false, status: active },
    { participantId: 'participant-2', name: 'Martín', initials: 'MA', tone: 'violet', correctAnswers: 16, bag: 112, isMe: false, status: active },
    { participantId: 'participant-4', name: 'Lucía', initials: 'LU', tone: 'brand', correctAnswers: 13, bag: 91, isMe: false, status: active },
    { participantId: 'participant-5', name: 'Diego', initials: 'DI', tone: 'coral', correctAnswers: 12, bag: 86, isMe: false, status: active },
    {
      participantId: 'participant-6',
      name: 'Camila',
      initials: 'CA',
      tone: 'violet',
      correctAnswers: 4,
      bag: 40,
      isMe: false,
      status: { kind: 'inactive', daysMissed: 2 },
    },
  ];
  const me: Omit<RankingEntry, 'position'> = {
    participantId: 'participant-3',
    name: 'Manuel',
    initials: 'VO',
    tone: 'sky',
    correctAnswers: myCorrect,
    bag: myBag,
    isMe: true,
    status: active,
  };
  // Mock "server" ordering by bag; the real server also resolves ties.
  return [...others, me]
    .sort((a, b) => b.bag - a.bag)
    .map((row, index) => ({ ...row, position: index + 1 }));
}

/** The bag before today and the match net before today (Match detail reference: 104, +24). */
const BAG_BEFORE = 104;
const NET_BEFORE = 24;
const CORRECT_BEFORE = 15;

function build(
  sessionId: string,
  seed: Pick<DaySummary, 'correctAnswers' | 'atLeast' | 'winSession' | 'dayNet'> &
    Partial<Pick<DaySummary, 'day' | 'isFinalDay' | 'mode'>>,
): DaySummary {
  const bag = BAG_BEFORE + seed.dayNet;
  const rows = ranking(bag, CORRECT_BEFORE + seed.correctAnswers);
  return {
    sessionId,
    matchId: 'match-viernes',
    matchTitle: 'Trivia de los viernes',
    day: 3,
    totalDays: 5,
    isFinalDay: false,
    mode: 'normal',
    questionCount: 7,
    bag,
    matchNet: NET_BEFORE + seed.dayNet,
    myPosition: rows.find((row) => row.isMe)?.position ?? rows.length,
    ranking: rows,
    ...seed,
  };
}

function buildScenario(scenario: MockDaySummaryScenario, sessionId: string): DaySummary {
  const atLeastFive = { threshold: 5, questionCount: 7, reached: true, net: 5 };
  switch (scenario) {
    case 'reference':
      // Questions +4, "al menos 5" +5 (5 × 2 = 10 total); "ganar la sesión" reserve aside.
      return build(sessionId, { correctAnswers: 5, atLeast: atLeastFive, winSession: { status: 'pending' }, dayNet: 9 });
    case 'won':
      // Questions +4, "al menos 5" +5, "ganar la sesión" +22 (5 × 5,4 = 27 total).
      return build(sessionId, {
        correctAnswers: 5,
        atLeast: atLeastFive,
        winSession: { status: 'won', net: 22 },
        dayNet: 31,
      });
    case 'lost':
      // Questions -3, "al menos 6" -5, "ganar la sesión" -5.
      return build(sessionId, {
        correctAnswers: 4,
        atLeast: { threshold: 6, questionCount: 7, reached: false, net: -5 },
        winSession: { status: 'lost', net: -5 },
        dayNet: -13,
      });
    case 'even':
      // Every question with 0 Pulsos and no confidence on the topic.
      return build(sessionId, { correctAnswers: 3, atLeast: null, winSession: null, dayNet: 0 });
    case 'refunded':
      return build(sessionId, { correctAnswers: 5, atLeast: atLeastFive, winSession: { status: 'refunded' }, dayNet: 9 });
    case 'no-stakes':
      return build(sessionId, { correctAnswers: 6, atLeast: null, winSession: null, dayNet: 7 });
    case 'final-day':
      return build(sessionId, {
        day: 5,
        isFinalDay: true,
        correctAnswers: 5,
        atLeast: atLeastFive,
        winSession: { status: 'pending' },
        dayNet: 9,
      });
    case 'quick':
      return build(sessionId, {
        mode: 'quick',
        correctAnswers: 5,
        atLeast: atLeastFive,
        winSession: { status: 'pending' },
        dayNet: 9,
      });
  }
}

/** H23: a session of the quick match, as the server would report it (session number, last one). */
export function withFastMode(
  summary: DaySummary,
  fastModeScenario: MockFastModeScenario = MOCK_FAST_MODE_SCENARIO,
): DaySummary {
  const matchId = matchIdForSession(summary.sessionId);
  if (!isMockFastMode(matchId, fastModeScenario)) return summary;
  const day = parseMockSessionId(summary.sessionId).session ?? MOCK_FAST_MODE_FIRST_SESSION;
  return {
    ...summary,
    matchId,
    mode: 'quick',
    day,
    totalDays: MOCK_FAST_MODE_TOTAL_SESSIONS,
    isFinalDay: day >= MOCK_FAST_MODE_TOTAL_SESSIONS,
  };
}

type MockOptions = {
  scenario?: MockDaySummaryScenario;
  delayMs?: number;
  fail?: boolean;
  failFirstAttempts?: number;
  fastModeScenario?: MockFastModeScenario;
};

export function createMockDaySummarySource({
  scenario = MOCK_SUMMARY_SCENARIO,
  delayMs = MOCK_SUMMARY_DELAY_MS,
  fail = MOCK_SUMMARY_FAIL,
  failFirstAttempts = MOCK_SUMMARY_FAIL_FIRST_ATTEMPTS,
  fastModeScenario = MOCK_FAST_MODE_SCENARIO,
}: MockOptions = {}): DaySummarySource {
  let attempts = 0;
  return {
    getDaySummary: (sessionId) =>
      new Promise<DaySummary>((resolve, reject) => {
        attempts += 1;
        const shouldFail = fail || attempts <= failFirstAttempts;
        setTimeout(() => {
          if (shouldFail) {
            reject(new Error('Mock day summary source failure'));
            return;
          }
          resolve(withFastMode(buildScenario(scenario, sessionId), fastModeScenario));
        }, delayMs);
      }),
  };
}

export const mockDaySummarySource = createMockDaySummarySource();
