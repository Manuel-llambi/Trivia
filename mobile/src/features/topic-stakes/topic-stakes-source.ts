/**
 * Port for the confidence in today's topic (H8 "Ganar la sesión", H9 "Acertar al menos X
 * de las 7"). Server-shaped: the server sends the values, the app only
 * previews. Previews ("Si acertás", "Cobrás N total", available chip, "Otro" maximum) are
 * computed with the same pure rules the server uses (R2) and never move Pulsos: the stakes
 * are sent and reserved on "Jugar la sesión" (H10), where the server recalculates and
 * rejects invalid amounts.
 */

/** Multiplier or factor in hundredths (×5,4 → 540, factor 0,9 → 90), like `packages/rules`. */
export type Hundredths = number;

export type WinSessionContext = {
  /** Participants not expelled, counted at the day's opening. Fixes today's multiplier. */
  standingAtOpen: number;
  /** Configured factor per standing player (MVP: 0,9 → 90). */
  factor: Hundredths;
};

/** One "at least X" threshold and its total payout, like `AtLeastTier` in `packages/rules`. */
export type AtLeastTier = {
  /** Minimum correct answers required (MVP: 4, 5, 6, 7). */
  threshold: number;
  /** Total payout multiplier, stake included (MVP: 130, 200, 400, 800). */
  multiplier: Hundredths;
};

export type TopicStakeContext = {
  matchId: string;
  /** Bag minus what is already reserved, as the server counts it. */
  availablePulsos: number;
  /** Quick amounts of the pills (MVP: 0, 1, 5, 10). Configuration, not code. */
  stakePresets: number[];
  winSession: WinSessionContext;
  /** Allowed thresholds of "Acertar al menos X de las 7", ascending. Configuration, not code. */
  atLeastTiers: AtLeastTier[];
};

export interface TopicStakesSource {
  getTopicStakeContext(matchId: string): Promise<TopicStakeContext>;
}
