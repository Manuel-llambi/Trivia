import { recordMockExpulsion } from '../expulsion/mock-expulsion-registry';
import type { AuraBalance, MatchEnd, MatchEndSource, MatchEndTimings } from './match-end-source';
import { markMockMatchEndSeen, mockMatchEndFor, pendingMockMatchEndIds, recordMockMatchEnd } from './mock-match-end-registry';

/**
 * Temporary mock adapter until the Supabase backend exists (H19). It plays the server: on the
 * first request it records the resolved matches of the scenario in the shared registry, and the
 * home opens the first pending end screen (the "next time the app opens").
 * - MOCK_MATCH_END_SCENARIO:
 *   reference (`Gana.png`: 1 aura, 16 -> 22, "Ganaste +6", 2º de 4),
 *   loss (16 -> 11, "Perdiste -5", 4º de 4),
 *   aura (20 + 9: one aura close, "Completaste tu 2ª aura", "Seguís desde 4 de 25 pulsos"),
 *   multi-aura (20 + 40: a single close, the number jumps from 1 to 3, the rest is 10),
 *   loss-down (2 auras and 3 -> 1 aura and 23: the number drops at once, no red, no animation),
 *   even (net 0: "Sin cambios"),
 *   tie (1º shared: "Quedaste 1º de 4 jugadores (empate)"),
 *   last-standing (a match of 2 resolved because only one player was left),
 *   expelled (bag at 0 earlier: "Perdiste -50", PO 25/11/2026; the expulsion sheet goes first,
 *     so open "Trivia de los viernes" from the home: sheet, then the end; 6º de 6 like the
 *     Match detail mock, which has 6 players),
 *   queue (two resolved matches: "Continuar" goes from the first to the second, then home),
 *   after-session (resolves when today's session of "Trivia de los viernes" is complete: play
 *     it to the end, then Day summary, "Ver partida" and the end opens over the Match detail),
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
  | 'multi-aura'
  | 'loss-down'
  | 'even'
  | 'tie'
  | 'last-standing'
  | 'expelled'
  | 'queue'
  | 'after-session'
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
  settleMs: 400,
  dockDelayMs: 500,
};

const PULSOS_PER_AURA = 25;
const MAIN_MATCH = 'match-viernes';
const SECOND_MATCH = 'match-laburo-played';

const balance = (aura: number, progress: number): AuraBalance => ({ aura, progress });

type EndFields = Pick<MatchEnd, 'position' | 'playerCount' | 'net' | 'before' | 'after'> &
  Partial<Pick<MatchEnd, 'matchId' | 'title' | 'outcome' | 'sharedPosition'>>;

const end = (fields: EndFields): MatchEnd => ({
  matchId: MAIN_MATCH,
  title: 'Partida con la barra',
  outcome: 'finished',
  sharedPosition: false,
  pulsosPerAura: PULSOS_PER_AURA,
  emblemChanged: false,
  timings: MOCK_MATCH_END_TIMINGS,
  ...fields,
});

const REFERENCE = end({ position: 2, playerCount: 4, net: 6, before: balance(1, 16), after: balance(1, 22) });

/** Records the scenario's resolved matches, as the server would have them. */
export function seedMockMatchEndScenario(scenario: MockMatchEndScenario): void {
  switch (scenario) {
    case 'reference':
      recordMockMatchEnd(REFERENCE);
      return;
    case 'loss':
      recordMockMatchEnd(end({ position: 4, playerCount: 4, net: -5, before: balance(1, 16), after: balance(1, 11) }));
      return;
    case 'aura':
      recordMockMatchEnd(end({ position: 1, playerCount: 4, net: 9, before: balance(1, 20), after: balance(2, 4) }));
      return;
    case 'multi-aura':
      recordMockMatchEnd(end({ position: 1, playerCount: 6, net: 40, before: balance(1, 20), after: balance(3, 10) }));
      return;
    case 'loss-down':
      recordMockMatchEnd(end({ position: 3, playerCount: 4, net: -5, before: balance(2, 3), after: balance(1, 23) }));
      return;
    case 'even':
      recordMockMatchEnd(end({ position: 2, playerCount: 4, net: 0, before: balance(1, 16), after: balance(1, 16) }));
      return;
    case 'tie':
      recordMockMatchEnd(
        end({ position: 1, playerCount: 4, sharedPosition: true, net: 6, before: balance(1, 16), after: balance(1, 22) }),
      );
      return;
    case 'last-standing':
      recordMockMatchEnd(end({ position: 1, playerCount: 2, net: 8, before: balance(1, 10), after: balance(1, 18) }));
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
