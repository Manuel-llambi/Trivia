import { recordMockExpulsion } from '../expulsion/mock-expulsion-registry';
import type {
  AuraBalance,
  MatchEnd,
  MatchEndAchievements,
  MatchEndSource,
  MatchEndTimings,
} from './match-end-source';
import { markMockMatchEndSeen, mockMatchEndFor, pendingMockMatchEndIds, recordMockMatchEnd } from './mock-match-end-registry';

/**
 * Temporary mock adapter until the Supabase backend exists (H19, H20). It plays the server: on
 * the first request it records the resolved matches of the scenario in the shared registry, and
 * the home opens the first pending end screen (the "next time the app opens"). Every scenario
 * carries achievements ("Tus logros") unless said otherwise; the mock does not derive them.
 * - MOCK_MATCH_END_SCENARIO:
 *   reference (`Gana.png`: 1 aura, 16 -> 22, "Ganaste +6", 2º de 4; H20 adds "Ganó Sofía" and
 *     the achievements below the block),
 *   loss (16 -> 11, "Perdiste -5", 4º de 4; best day with 0),
 *   aura (20 + 9: one aura close, "Completaste tu 2ª aura", "Seguís desde 4 de 25 pulsos"; 1º as
 *     the last one standing, so no prize),
 *   aura-exact (H21, `cierre_light.png`: 20 + 5, the ring fills, closes and drains to an empty
 *     ring: "Completaste tu 2ª aura", "Seguís desde 0 de 25 pulsos"; last one standing, no prize),
 *   multi-aura (20 + 40: a single close, the number jumps from 1 to 3, the rest is 10; last one
 *     standing, no prize),
 *   loss-down (2 auras and 3 -> 1 aura and 23: the number drops at once, no red, no animation;
 *     best day negative),
 *   even (net 0: "Sin cambios"),
 *   tie (1º shared by 4: "(empate)", "+37 pulsos · Premio dividido entre 4", prize in the ring),
 *   last-standing (a match of 2 resolved because only one player was left: 1º, no prize block),
 *   expelled (bag at 0 earlier: "Perdiste -50", PO 25/11/2026, with the achievements earned before;
 *     the expulsion sheet goes first, so open "Trivia de los viernes" from the home: sheet, then
 *     the end; 6º de 6 like the Match detail mock, which has 6 players),
 *   queue (two resolved matches: "Continuar" goes from the first to the second, then home),
 *   after-session (resolves when today's session of "Trivia de los viernes" is complete: play
 *     it to the end, then Day summary, "Ver partida" and the end opens over the Match detail),
 *   prize (H20: 1º de 4, "Ganaste +6" counts to 6, then the prize block appears and the ring goes
 *     through the 150 of the prize: a single close, from 1 to 7 auras),
 *   prize-not-in-balance (H20: the prize block appears when the count settles; the ring stops
 *     at 22),
 *   winner-loss-prize (H20: 1º with "Perdiste -3"; then the prize appears and the ring goes up),
 *   two-winners (H20: 3º de 4 with "Ganaron Sofía y Martín"),
 *   no-achievements (H20: the reference without any achievement: no "Tus logros" block),
 *   none (nothing resolved).
 * - MOCK_MATCH_END_DELAY_MS: how long each request takes.
 * - MOCK_MATCH_END_FAIL: true to fail every request (the end screen shows the R1 error block;
 *   the home shows nothing and asks again on its next focus).
 * - MOCK_MATCH_END_FAIL_FIRST_ATTEMPTS: fail only the first N `getMatchEnd` requests, to try
 *   "Reintentar".
 * Each end opens once per app run: "Continuar" marks it seen; reload the app to see it again.
 */
export type MockMatchEndScenario =
  | 'reference'
  | 'loss'
  | 'aura'
  | 'aura-exact'
  | 'multi-aura'
  | 'loss-down'
  | 'even'
  | 'tie'
  | 'last-standing'
  | 'expelled'
  | 'queue'
  | 'after-session'
  | 'prize'
  | 'prize-not-in-balance'
  | 'winner-loss-prize'
  | 'two-winners'
  | 'no-achievements'
  | 'none';

export const MOCK_MATCH_END_SCENARIO: MockMatchEndScenario = 'reference';
export const MOCK_MATCH_END_DELAY_MS = 400;
export const MOCK_MATCH_END_FAIL = false;
export const MOCK_MATCH_END_FAIL_FIRST_ATTEMPTS = 0;

/** Reference durations of `animacion_fin_partida.html` and `cierre_light.png` (server config). */
export const MOCK_MATCH_END_TIMINGS: MatchEndTimings = {
  introMs: 900,
  blockAppearMs: 400,
  gainStepMs: 95,
  lossStepMs: 130,
  maxCountMs: 2500,
  closeHoldMs: 200,
  pulseMs: 600,
  numberSwapMs: 150,
  emptyMs: 500,
  centerFadeInMs: 200,
  centerFadeOutMs: 400,
  drainSegmentMs: 200,
  drainStaggerMs: 6,
  settleMs: 400,
  dockDelayMs: 500,
  extrasAppearMs: 400,
  extrasGapMs: 300,
};

const PULSOS_PER_AURA = 25;
/** Prize of the 1st place, from the rules config (provisional until the simulation). */
const PRIZE = 150;
const MAIN_MATCH = 'match-viernes';
const SECOND_MATCH = 'match-laburo-played';

const balance = (aura: number, progress: number): AuraBalance => ({ aura, progress });

const ACHIEVEMENTS: MatchEndAchievements = {
  bestDay: { day: 3, net: 22 },
  biggestRisk: { amount: 15 },
  correctAnswers: { correct: 24, total: 35 },
};
const NO_ACHIEVEMENTS: MatchEndAchievements = { bestDay: null, biggestRisk: null, correctAnswers: null };

type EndFields = Pick<MatchEnd, 'position' | 'playerCount' | 'net' | 'before' | 'after'> &
  Partial<Omit<MatchEnd, 'position' | 'playerCount' | 'net' | 'before' | 'after'>>;

/** Not 1st: Sofía won. 1st: the player is the winner (no other names unless tied). */
const end = (fields: EndFields): MatchEnd => {
  const isWinner = fields.position === 1;
  return {
    matchId: MAIN_MATCH,
    title: 'Partida con la barra',
    outcome: 'finished',
    sharedPosition: false,
    endReason: 'completed',
    winners: isWinner ? [] : ['Sofía'],
    isWinner,
    prize: null,
    prizeIncludedInBalance: true,
    achievements: ACHIEVEMENTS,
    pulsosPerAura: PULSOS_PER_AURA,
    emblemChanged: false,
    timings: MOCK_MATCH_END_TIMINGS,
    ...fields,
  };
};

const REFERENCE = end({ position: 2, playerCount: 4, net: 6, before: balance(1, 16), after: balance(1, 22) });

/** Records the scenario's resolved matches, as the server would have them. */
export function seedMockMatchEndScenario(scenario: MockMatchEndScenario): void {
  switch (scenario) {
    case 'reference':
      recordMockMatchEnd(REFERENCE);
      return;
    case 'loss':
      recordMockMatchEnd(
        end({
          position: 4,
          playerCount: 4,
          net: -5,
          before: balance(1, 16),
          after: balance(1, 11),
          achievements: { ...ACHIEVEMENTS, bestDay: { day: 2, net: 0 }, correctAnswers: { correct: 15, total: 35 } },
        }),
      );
      return;
    case 'aura':
      recordMockMatchEnd(
        end({ position: 1, playerCount: 4, endReason: 'last-standing', net: 9, before: balance(1, 20), after: balance(2, 4) }),
      );
      return;
    case 'aura-exact':
      recordMockMatchEnd(
        end({ position: 1, playerCount: 4, endReason: 'last-standing', net: 5, before: balance(1, 20), after: balance(2, 0) }),
      );
      return;
    case 'multi-aura':
      recordMockMatchEnd(
        end({ position: 1, playerCount: 6, endReason: 'last-standing', net: 40, before: balance(1, 20), after: balance(3, 10) }),
      );
      return;
    case 'loss-down':
      recordMockMatchEnd(
        end({
          position: 3,
          playerCount: 4,
          net: -5,
          before: balance(2, 3),
          after: balance(1, 23),
          achievements: { ...ACHIEVEMENTS, bestDay: { day: 1, net: -3 } },
        }),
      );
      return;
    case 'even':
      recordMockMatchEnd(end({ position: 2, playerCount: 4, net: 0, before: balance(1, 16), after: balance(1, 16) }));
      return;
    case 'tie':
      // 41 free + 6 + 37 of the split prize = 84: 3 auras and 9.
      recordMockMatchEnd(
        end({
          position: 1,
          playerCount: 6,
          sharedPosition: true,
          winners: ['Sofía', 'Martín', 'Lucía'],
          net: 6,
          prize: { amount: Math.floor(PRIZE / 4), splitAmong: 4 },
          before: balance(1, 16),
          after: balance(3, 9),
        }),
      );
      return;
    case 'last-standing':
      recordMockMatchEnd(
        end({ position: 1, playerCount: 2, endReason: 'last-standing', net: 8, before: balance(1, 10), after: balance(1, 18) }),
      );
      return;
    case 'expelled':
      // The sheet goes first (N3): the expulsion is unseen until the player opens the match.
      recordMockExpulsion({ matchId: MAIN_MATCH, moment: 'win-session-resolution', finalPosition: 6, reflection: null });
      recordMockMatchEnd(
        end({
          title: 'Trivia de los viernes',
          outcome: 'expelled',
          position: 6,
          playerCount: 6,
          net: -50,
          before: balance(3, 5),
          after: balance(1, 5),
          achievements: {
            bestDay: { day: 1, net: 4 },
            biggestRisk: { amount: 20 },
            correctAnswers: { correct: 9, total: 21 },
          },
        }),
      );
      return;
    case 'queue':
      recordMockMatchEnd(REFERENCE);
      recordMockMatchEnd(
        end({
          matchId: SECOND_MATCH,
          title: 'Los del laburo',
          position: 3,
          playerCount: 5,
          net: -8,
          before: balance(1, 22),
          after: balance(1, 14),
        }),
      );
      return;
    case 'after-session':
      recordMockMatchEnd({ ...REFERENCE, title: 'Trivia de los viernes' }, { afterSession: true });
      return;
    case 'prize':
      // 41 free + 6 + 150 = 197: 7 auras and 22.
      recordMockMatchEnd(
        end({
          position: 1,
          playerCount: 4,
          net: 6,
          prize: { amount: PRIZE, splitAmong: 1 },
          before: balance(1, 16),
          after: balance(7, 22),
        }),
      );
      return;
    case 'prize-not-in-balance':
      recordMockMatchEnd(
        end({
          position: 1,
          playerCount: 4,
          net: 6,
          prize: { amount: PRIZE, splitAmong: 1 },
          prizeIncludedInBalance: false,
          before: balance(1, 16),
          after: balance(1, 22),
        }),
      );
      return;
    case 'winner-loss-prize':
      // 41 free - 3 + 150 = 188: 7 auras and 13.
      recordMockMatchEnd(
        end({
          position: 1,
          playerCount: 4,
          net: -3,
          prize: { amount: PRIZE, splitAmong: 1 },
          before: balance(1, 16),
          after: balance(7, 13),
        }),
      );
      return;
    case 'two-winners':
      recordMockMatchEnd(
        end({
          position: 3,
          playerCount: 4,
          winners: ['Sofía', 'Martín'],
          net: 2,
          before: balance(1, 16),
          after: balance(1, 18),
        }),
      );
      return;
    case 'no-achievements':
      recordMockMatchEnd({ ...REFERENCE, achievements: NO_ACHIEVEMENTS });
      return;
    case 'none':
      return;
  }
}

type MockOptions = {
  scenario?: MockMatchEndScenario;
  delayMs?: number;
  fail?: boolean;
  failFirstAttempts?: number;
};

export function createMockMatchEndSource({
  scenario = MOCK_MATCH_END_SCENARIO,
  delayMs = MOCK_MATCH_END_DELAY_MS,
  fail = MOCK_MATCH_END_FAIL,
  failFirstAttempts = MOCK_MATCH_END_FAIL_FIRST_ATTEMPTS,
}: MockOptions = {}): MatchEndSource {
  let seeded = false;
  let endAttempts = 0;

  const seed = () => {
    if (seeded) return;
    seeded = true;
    seedMockMatchEndScenario(scenario);
  };

  const later = <T>(work: () => T, shouldFail = fail) =>
    new Promise<T>((resolve, reject) => {
      setTimeout(() => {
        if (shouldFail) {
          reject(new Error('Mock match end source failure'));
          return;
        }
        try {
          resolve(work());
        } catch (error) {
          reject(error);
        }
      }, delayMs);
    });

  return {
    getPendingMatchEnds: () => {
      seed();
      return later(() => pendingMockMatchEndIds());
    },
    getMatchEnd: (matchId) => {
      seed();
      endAttempts += 1;
      return later(() => {
        const found = mockMatchEndFor(matchId);
        if (!found) throw new Error(`Mock match end: ${matchId} is not resolved`);
        return found;
      }, fail || endAttempts <= failFirstAttempts);
    },
    markMatchEndSeen: (matchId) => {
      // Applied at once (answered after the delay), so the home never reopens a seen end.
      if (!fail) markMockMatchEndSeen(matchId);
      return later(() => undefined);
    },
  };
}

export const mockMatchEndSource = createMockMatchEndSource();
