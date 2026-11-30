import { mockExpulsionFor, recordMockExpulsion } from '@/features/expulsion/mock-expulsion-registry';
import {
  isMockFastMode,
  MOCK_FAST_MODE_SCENARIO,
  type MockFastModeScenario,
  mockFastProgress,
} from '@/features/fast-mode/mock-fast-mode';
import { mockSessionIdFor } from '@/features/session-start/mock-session-id';
import { recordSessionOpened, sessionStatusFor } from '@/features/session-start/mock-session-registry';

import type { MatchDetail, MatchDetailSource, RankingEntry } from './match-detail-source';

/**
 * Temporary mock adapter until the Supabase backend exists. It ignores the match id
 * (it only echoes it back) and returns the same scenario for every match.
 * Tweak these constants to preview each state in Expo Go:
 * - MOCK_SCENARIO:
 *   reference (Match Detail/Ranking.png), tie (1º, 2º, 2º, 4º), tie-first (two 1º),
 *   losing (negative net), even (net 0, "sin cambios"), closing (window closes after 15 s
 *   with the screen open), closed (window already closed, not played), played (already
 *   played today), out (I am expelled: "Sin pulsos", no play button), many (12 players, scroll),
 *   in-session (today's session was started in an earlier run and left half way, H16:
 *   "Jugar la sesión" goes straight back into it; MOCK_QUESTION_SCENARIO picks what the
 *   question screen finds: `resume`, `answered`, `answered-expired`, `closed`...).
 *   out-unseen (H18: "ganar la sesión" emptied my bag after yesterday's session; the expulsion
 *   sheet opens over this screen the first time, then only the out state stays),
 *   expelled-after-session (H18, N3: my turn as in `reference`; once today's session is
 *   finished, the server resolves "ganar la sesión" and my bag reaches 0, so after the Day
 *   summary "Ver partida" lands here with the sheet on top. Pair it with
 *   `MOCK_SUMMARY_SCENARIO = 'lost'` to read a matching summary).
 *   missed-several (H22: day 3 closed without playing, after also missing day 2: my row reads
 *   "No jugó 2 días" and "Tu puesto" "sin cambios"; pair it with
 *   `MOCK_HISTORY_SCENARIO = 'missed-several'`).
 *   H22 in every scenario: once the window is closed and today's session was never started,
 *   the mock server records the lost day: my row turns dimmed with "No jugó N días" (one more
 *   than the days it already had) and the notice "Esta sesión cerró sin jugarse. No se movieron
 *   pulsos." shows under "Tu puesto". `closed` shows it at once (pair it with
 *   `MOCK_HISTORY_SCENARIO = 'missed-today'`), `closing` after 15 s with the screen open.
 *   In every scenario where it is my turn, a session started from the topic screen is
 *   reported as open (`in-session`) until its last question, and then as played today.
 *   An expulsion recorded by the question mock (`bust`, `answered-bust`) reports me out in
 *   any scenario.
 *   H23: with `MOCK_FAST_MODE_SCENARIO = 'on'` (in `mock-fast-mode.ts`), "Trivia de los viernes"
 *   is a quick match in any scenario: "MODO RÁPIDO" chip and "Sesión N de 5" in the header; once
 *   a session is played, `brand` "Descubrir tema" opens the draw of the next one (none after
 *   session 5).
 * - MOCK_DELAY_MS: how long the loading skeleton stays on screen.
 * - MOCK_FAIL: true to show the error block (tap "Reintentar").
 * - MOCK_FAIL_FIRST_ATTEMPTS: fail only the first N calls, so retry succeeds afterwards.
 */
export type MockMatchDetailScenario =
  | 'reference'
  | 'tie'
  | 'tie-first'
  | 'losing'
  | 'even'
  | 'closing'
  | 'closed'
  | 'played'
  | 'out'
  | 'many'
  | 'in-session'
  | 'out-unseen'
  | 'expelled-after-session'
  | 'missed-several';

export const MOCK_SCENARIO: MockMatchDetailScenario = 'reference';
export const MOCK_DELAY_MS = 800;
export const MOCK_FAIL = false;
export const MOCK_FAIL_FIRST_ATTEMPTS = 0;

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
/** Closing window for the `closing` scenario, so the screen can be seen updating itself. */
const CLOSING_SOON_MS = 15 * 1000;

const active = { kind: 'active' } as const;
/** H18: what the mock server reports with an expulsion after the session (fixed values). */
const RESOLUTION_REFLECTION = { riskiestCount: 3, bagSharePercent: 80 } as const;
/** Net of the match for an expelled player: the whole entry bag (50 in the MVP) lost. */
const EXPELLED_NET = -50;

type RowSeed = Omit<RankingEntry, 'participantId' | 'isMe' | 'status'> &
  Partial<Pick<RankingEntry, 'isMe' | 'status'>>;

const rows = (seeds: RowSeed[]): RankingEntry[] =>
  seeds.map((seed, index) => ({
    participantId: `participant-${index + 1}`,
    isMe: false,
    status: active,
    ...seed,
  }));

/** Values from the reference screen (Match Detail/Ranking.png). */
const referenceRanking = (): RankingEntry[] =>
  rows([
    { position: 1, name: 'Sofía', initials: 'SO', tone: 'sun', correctAnswers: 17, bag: 128 },
    { position: 2, name: 'Martín', initials: 'MA', tone: 'violet', correctAnswers: 16, bag: 112 },
    { position: 3, name: 'Manuel', initials: 'VO', tone: 'sky', correctAnswers: 15, bag: 104, isMe: true },
    { position: 4, name: 'Lucía', initials: 'LU', tone: 'brand', correctAnswers: 13, bag: 91 },
    { position: 5, name: 'Diego', initials: 'DI', tone: 'coral', correctAnswers: 12, bag: 86 },
    {
      position: 6,
      name: 'Camila',
      initials: 'CA',
      tone: 'violet',
      correctAnswers: 4,
      bag: 40,
      status: { kind: 'inactive', daysMissed: 2 },
    },
  ]);

const reference = (closesAtMs: number): MatchDetail => ({
  id: 'match-viernes',
  title: 'Trivia de los viernes',
  day: 3,
  totalDays: 5,
  playerCount: 6,
  closesAt: new Date(closesAtMs).toISOString(),
  windowStatus: 'open',
  myStatus: 'to-play',
  openSessionId: null,
  myPosition: 3,
  myNet: 24,
  ranking: referenceRanking(),
});

const MANY_NAMES = ['Sofía', 'Martín', 'Lucía', 'Diego', 'Camila', 'Joaquín', 'Ana', 'Federico', 'Manuel', 'Julia', 'Tomás', 'Paula'];
const TONES: RankingEntry['tone'][] = ['sun', 'violet', 'brand', 'coral', 'sky'];

function buildScenario(scenario: MockMatchDetailScenario, createdAt: number): MatchDetail {
  const later = createdAt + 6 * HOUR_MS + 20 * MINUTE_MS;
  const base = reference(later);
  switch (scenario) {
    case 'reference':
      return base;
    case 'tie':
      return {
        ...base,
        myPosition: 2,
        myNet: 32,
        ranking: base.ranking.map((row) => (row.isMe ? { ...row, position: 2, bag: 112 } : row)),
      };
    case 'tie-first':
      return {
        ...base,
        ranking: base.ranking.map((row) => (row.position === 2 ? { ...row, position: 1, bag: 128 } : row)),
      };
    case 'losing':
      return {
        ...base,
        myPosition: 5,
        myNet: -8,
        ranking: rows([
          { position: 1, name: 'Sofía', initials: 'SO', tone: 'sun', correctAnswers: 17, bag: 128 },
          { position: 2, name: 'Martín', initials: 'MA', tone: 'violet', correctAnswers: 16, bag: 112 },
          { position: 3, name: 'Lucía', initials: 'LU', tone: 'brand', correctAnswers: 13, bag: 91 },
          { position: 4, name: 'Diego', initials: 'DI', tone: 'coral', correctAnswers: 12, bag: 86 },
          { position: 5, name: 'Manuel', initials: 'VO', tone: 'sky', correctAnswers: 10, bag: 72, isMe: true },
          { position: 6, name: 'Camila', initials: 'CA', tone: 'violet', correctAnswers: 4, bag: 40, status: { kind: 'inactive', daysMissed: 1 } },
        ]),
      };
    case 'even':
      return {
        ...base,
        myPosition: 5,
        myNet: 0,
        ranking: rows([
          { position: 1, name: 'Sofía', initials: 'SO', tone: 'sun', correctAnswers: 17, bag: 128 },
          { position: 2, name: 'Martín', initials: 'MA', tone: 'violet', correctAnswers: 16, bag: 112 },
          { position: 3, name: 'Lucía', initials: 'LU', tone: 'brand', correctAnswers: 13, bag: 91 },
          { position: 4, name: 'Diego', initials: 'DI', tone: 'coral', correctAnswers: 12, bag: 86 },
          { position: 5, name: 'Manuel', initials: 'VO', tone: 'sky', correctAnswers: 11, bag: 80, isMe: true },
          { position: 6, name: 'Camila', initials: 'CA', tone: 'violet', correctAnswers: 4, bag: 40, status: { kind: 'inactive', daysMissed: 2 } },
        ]),
      };
    case 'closing':
      return reference(createdAt + CLOSING_SOON_MS);
    case 'closed':
      return reference(createdAt - HOUR_MS);
    case 'missed-several':
      return {
        ...reference(createdAt - HOUR_MS),
        myPosition: 5,
        myNet: 0,
        ranking: rows([
          { position: 1, name: 'Sofía', initials: 'SO', tone: 'sun', correctAnswers: 17, bag: 128 },
          { position: 2, name: 'Martín', initials: 'MA', tone: 'violet', correctAnswers: 16, bag: 112 },
          { position: 3, name: 'Lucía', initials: 'LU', tone: 'brand', correctAnswers: 13, bag: 91 },
          { position: 4, name: 'Diego', initials: 'DI', tone: 'coral', correctAnswers: 12, bag: 86 },
          // Missed day 2 already; today's close adds day 3 (see `withMissedDay`).
          { position: 5, name: 'Manuel', initials: 'VO', tone: 'sky', correctAnswers: 3, bag: 50, isMe: true, status: { kind: 'inactive', daysMissed: 1 } },
          { position: 6, name: 'Camila', initials: 'CA', tone: 'violet', correctAnswers: 4, bag: 40, status: { kind: 'inactive', daysMissed: 2 } },
        ]),
      };
    case 'played':
      return { ...base, myStatus: 'played-today' };
    case 'in-session':
    case 'expelled-after-session':
    case 'out-unseen':
      // `in-session`: opened in an earlier run, recorded in the shared session registry on the
      // first request. `out-unseen` and `expelled-after-session`: the expulsion registry turns
      // this into the out state (see `asExpelled`).
      return base;
    case 'out':
      return {
        ...base,
        myStatus: 'out',
        myPosition: 6,
        myNet: -80,
        ranking: rows([
          { position: 1, name: 'Sofía', initials: 'SO', tone: 'sun', correctAnswers: 17, bag: 128 },
          { position: 2, name: 'Martín', initials: 'MA', tone: 'violet', correctAnswers: 16, bag: 112 },
          { position: 3, name: 'Lucía', initials: 'LU', tone: 'brand', correctAnswers: 13, bag: 91 },
          { position: 4, name: 'Diego', initials: 'DI', tone: 'coral', correctAnswers: 12, bag: 86 },
          { position: 5, name: 'Camila', initials: 'CA', tone: 'violet', correctAnswers: 4, bag: 40, status: { kind: 'inactive', daysMissed: 2 } },
          { position: 6, name: 'Manuel', initials: 'VO', tone: 'sky', correctAnswers: 6, bag: 0, isMe: true, status: { kind: 'out' } },
        ]),
      };
    case 'many':
      return {
        ...base,
        playerCount: MANY_NAMES.length,
        myPosition: 9,
        myNet: -12,
        ranking: rows(
          MANY_NAMES.map((name, index) => ({
            position: index + 1,
            name,
            initials: name === 'Manuel' ? 'VO' : name.slice(0, 2).toUpperCase(),
            tone: name === 'Manuel' ? 'sky' : TONES[index % TONES.length],
            correctAnswers: 18 - index,
            bag: 130 - index * 9,
            isMe: name === 'Manuel',
            status: index === MANY_NAMES.length - 1 ? { kind: 'out' } : active,
          })),
        ),
      };
  }
}

/**
 * Today's session as the shared registry knows it (H16): open while it has questions left,
 * played once the player moved on from the last one. Only when it is my turn.
 */
function todaysSession(matchId: string, detail: MatchDetail): Pick<MatchDetail, 'myStatus' | 'openSessionId'> {
  if (detail.myStatus !== 'to-play') return { myStatus: detail.myStatus, openSessionId: null };
  const session = sessionStatusFor(matchId);
  if (session?.status === 'open') return { myStatus: 'in-session', openSessionId: session.sessionId };
  if (session?.status === 'complete') return { myStatus: 'played-today', openSessionId: null };
  return { myStatus: 'to-play', openSessionId: null };
}

/**
 * H23: the mock server's view of a quick match: the session number instead of the day, and
 * whether the next session can be drawn right after the one just played.
 */
export function withFastMode(detail: MatchDetail): MatchDetail {
  const progress = mockFastProgress(detail.id);
  return {
    ...detail,
    day: progress.session,
    totalDays: progress.totalSessions,
    fastMode: true,
    nextSessionReady: detail.myStatus === 'played-today' && progress.nextSessionReady,
  };
}

/**
 * H22: the mock server records today's lost day once the window closed and the session was
 * never started: my row turns `inactive` with one more missed day. Bag, net and position stay
 * as they were (a lost day moves no Pulsos). Any other state is returned as is.
 */
export function withMissedDay(detail: MatchDetail): MatchDetail {
  if (detail.windowStatus !== 'closed' || detail.myStatus !== 'to-play') return detail;
  return {
    ...detail,
    ranking: detail.ranking.map((row) => {
      if (!row.isMe) return row;
      const missedBefore = row.status.kind === 'inactive' ? row.status.daysMissed : 0;
      return { ...row, status: { kind: 'inactive', daysMissed: missedBefore + 1 } };
    }),
  };
}

/**
 * The mock server's view of an expelled player (H18): out of the match, no session, my row
 * dimmed with "Sin pulsos" and a bag of 0 at the bottom, at the final position the expulsion
 * reported. The others move up one place (no ties in the base scenarios).
 */
export function asExpelled(detail: MatchDetail, finalPosition: number): MatchDetail {
  const me = detail.ranking.find((row) => row.isMe);
  const others = detail.ranking.filter((row) => !row.isMe);
  const ranking: RankingEntry[] = others.map((row, index) => ({ ...row, position: index + 1 }));
  if (me) ranking.push({ ...me, position: finalPosition, bag: 0, status: { kind: 'out' } });
  return { ...detail, myStatus: 'out', openSessionId: null, myPosition: finalPosition, myNet: EXPELLED_NET, ranking };
}

/** Expulsions the mock server decides on its own (not through the question mock). */
function recordScenarioExpulsion(scenario: MockMatchDetailScenario, matchId: string, detail: MatchDetail) {
  const resolvedAfterSession =
    scenario === 'expelled-after-session' && sessionStatusFor(matchId)?.status === 'complete';
  if (scenario !== 'out-unseen' && !resolvedAfterSession) return;
  recordMockExpulsion({
    matchId,
    moment: 'win-session-resolution',
    finalPosition: detail.ranking.length,
    reflection: RESOLUTION_REFLECTION,
  });
}

type MockOptions = {
  scenario?: MockMatchDetailScenario;
  delayMs?: number;
  fail?: boolean;
  failFirstAttempts?: number;
  fastModeScenario?: MockFastModeScenario;
};

export function createMockMatchDetailSource({
  scenario = MOCK_SCENARIO,
  delayMs = MOCK_DELAY_MS,
  fail = MOCK_FAIL,
  failFirstAttempts = MOCK_FAIL_FIRST_ATTEMPTS,
  fastModeScenario = MOCK_FAST_MODE_SCENARIO,
}: MockOptions = {}): MatchDetailSource {
  let attempts = 0;
  // Built on the first request, so `closing` counts its 15 s from opening the detail.
  let detail: MatchDetail | undefined;

  return {
    getMatchDetail: (matchId) =>
      new Promise((resolve, reject) => {
        attempts += 1;
        const shouldFail = fail || attempts <= failFirstAttempts;
        setTimeout(() => {
          if (shouldFail) {
            reject(new Error('Mock match detail source failure'));
            return;
          }
          if (!detail && scenario === 'in-session') recordSessionOpened(matchId, mockSessionIdFor(matchId));
          detail ??= buildScenario(scenario, Date.now());
          // Mock "server" decision: a window past its close reports `closed`.
          const closed = Date.parse(detail.closesAt) <= Date.now();
          recordScenarioExpulsion(scenario, matchId, detail);
          const expulsion = mockExpulsionFor(matchId);
          const current: MatchDetail = {
            ...detail,
            ...todaysSession(matchId, detail),
            id: matchId,
            windowStatus: closed ? 'closed' : detail.windowStatus,
          };
          // Out of the match (H18) takes priority over any session state and over a lost day.
          const reported = expulsion ? asExpelled(current, expulsion.finalPosition) : withMissedDay(current);
          resolve(isMockFastMode(matchId, fastModeScenario) ? withFastMode(reported) : reported);
        }, delayMs);
      }),
  };
}

export const mockMatchDetailSource = createMockMatchDetailSource();
