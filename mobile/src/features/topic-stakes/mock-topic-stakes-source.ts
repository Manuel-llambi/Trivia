import {
  isMockFastMode,
  MOCK_FAST_MODE_SCENARIO,
  type MockFastModeScenario,
  mockFastNextSession,
} from '@/features/fast-mode/mock-fast-mode';

import type { AtLeastTier, TopicStakeContext, TopicStakesSource } from './topic-stakes-source';

/**
 * Temporary mock adapter until the Supabase backend exists. It ignores the match id (it
 * only echoes it back). Tweak these constants to preview each state in Expo Go:
 * - MOCK_STAKES_SCENARIO:
 *   reference (62 pulsos, 6 players: "Paga ×5,4 con 6 jugadores", 5 pulsos → +22 / 27),
 *   two-players (62 pulsos, 2 players: ×1,8),
 *   low-bag (7 pulsos: the 10 pill is disabled, "Otro" goes up to 7),
 *   empty-bag (0 pulsos: only 0 is available),
 *   many-players (62 pulsos, 12 players: ×10,8),
 *   other-tiers (62 pulsos, "al menos X" configured as 5 ×1,5 / 6 ×3 / 7 ×6: the threshold
 *   pills follow the configuration).
 *   Every scenario except other-tiers uses the MVP tiers 4 ×1,3 / 5 ×2 / 6 ×4 / 7 ×8
 *   ("Acertar al menos 6", 5 pulsos → +15 / Cobrás 20).
 *   H23: with `MOCK_FAST_MODE_SCENARIO = 'on'` (in `mock-fast-mode.ts`), each session of the
 *   quick match has its own players standing, fixed by the server when the first player starts
 *   it (FAST_MODE_STANDING_AT_OPEN): session 5 opens with 5 (×4,5), as if someone was expelled
 *   during session 4 and counted from the next one.
 * - MOCK_STAKES_DELAY_MS: how long the section skeleton stays on screen.
 * - MOCK_STAKES_FAIL: true to fail every load (error block, tap "Reintentar").
 * - MOCK_STAKES_FAIL_FIRST_ATTEMPTS: fail only the first N loads, so "Reintentar" works.
 */
export type MockStakesScenario =
  | 'reference'
  | 'two-players'
  | 'low-bag'
  | 'empty-bag'
  | 'many-players'
  | 'other-tiers';

export const MOCK_STAKES_SCENARIO: MockStakesScenario = 'reference';
export const MOCK_STAKES_DELAY_MS = 600;
export const MOCK_STAKES_FAIL = false;
export const MOCK_STAKES_FAIL_FIRST_ATTEMPTS = 0;

// MVP configuration values (provisional until the economy simulation runs).
const STAKE_PRESETS = [0, 1, 5, 10];
const WIN_SESSION_FACTOR = 90;
const AT_LEAST_TIERS: AtLeastTier[] = [
  { threshold: 4, multiplier: 130 },
  { threshold: 5, multiplier: 200 },
  { threshold: 6, multiplier: 400 },
  { threshold: 7, multiplier: 800 },
];
const OTHER_AT_LEAST_TIERS: AtLeastTier[] = [
  { threshold: 5, multiplier: 150 },
  { threshold: 6, multiplier: 300 },
  { threshold: 7, multiplier: 600 },
];

type ScenarioValues = { availablePulsos: number; standingAtOpen: number; atLeastTiers?: AtLeastTier[] };

const SCENARIOS: Record<MockStakesScenario, ScenarioValues> = {
  reference: { availablePulsos: 62, standingAtOpen: 6 },
  'two-players': { availablePulsos: 62, standingAtOpen: 2 },
  'low-bag': { availablePulsos: 7, standingAtOpen: 6 },
  'empty-bag': { availablePulsos: 0, standingAtOpen: 6 },
  'many-players': { availablePulsos: 62, standingAtOpen: 12 },
  'other-tiers': { availablePulsos: 62, standingAtOpen: 6, atLeastTiers: OTHER_AT_LEAST_TIERS },
};

/** H23: players standing when the first player started each session of the quick match. */
const FAST_MODE_STANDING_AT_OPEN: Record<number, number> = { 3: 6, 4: 6, 5: 5 };

type MockOptions = {
  scenario?: MockStakesScenario;
  delayMs?: number;
  fail?: boolean;
  failFirstAttempts?: number;
  fastModeScenario?: MockFastModeScenario;
};

export function createMockTopicStakesSource({
  scenario = MOCK_STAKES_SCENARIO,
  delayMs = MOCK_STAKES_DELAY_MS,
  fail = MOCK_STAKES_FAIL,
  failFirstAttempts = MOCK_STAKES_FAIL_FIRST_ATTEMPTS,
  fastModeScenario = MOCK_FAST_MODE_SCENARIO,
}: MockOptions = {}): TopicStakesSource {
  let attempts = 0;

  return {
    getTopicStakeContext: (matchId) => {
      attempts += 1;
      const shouldFail = fail || attempts <= failFirstAttempts;
      const { availablePulsos, standingAtOpen: scenarioStanding, atLeastTiers = AT_LEAST_TIERS } = SCENARIOS[scenario];
      const standingAtOpen = isMockFastMode(matchId, fastModeScenario)
        ? (FAST_MODE_STANDING_AT_OPEN[mockFastNextSession(matchId)] ?? scenarioStanding)
        : scenarioStanding;
      return new Promise<TopicStakeContext>((resolve, reject) => {
        setTimeout(() => {
          if (shouldFail) {
            reject(new Error('Mock topic stakes failure'));
            return;
          }
          resolve({
            matchId,
            availablePulsos,
            stakePresets: STAKE_PRESETS,
            winSession: { standingAtOpen, factor: WIN_SESSION_FACTOR },
            atLeastTiers,
          });
        }, delayMs);
      });
    },
  };
}

export const mockTopicStakesSource = createMockTopicStakesSource();
