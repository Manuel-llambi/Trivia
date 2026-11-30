/**
 * Port for the end-of-match screen (H19). The server decides everything: when the match is
 * resolved (the last player standing finishes day 5, the day 5 window closes or only one player
 * is left), the final position and ties, the bag returned to the free Pulsos, the net of the
 * match, the free balance before and after (aura and progress already derived) and whether the
 * player already saw the screen. The app only draws the ring between the two balances.
 */

/** A free Pulsos balance as the general counter shows it, already derived by the server. */
export type AuraBalance = {
  /** Current aura (floor(free Pulsos / pulsosPerAura), computed server-side). */
  aura: number;
  /** Pulsos toward the next aura (filled ring segments), computed server-side. */
  progress: number;
};

/**
 * Durations of the end-of-match sequence, from the server config (every adjustable value lives
 * in configuration; consistency report, item 4). The mock sends the reference values.
 */
export type MatchEndTimings = {
  /** Wait before the result block appears (900 ms). */
  introMs: number;
  /** Fade and 8px rise of the result block (400 ms). */
  blockAppearMs: number;
  /** Time per gained Pulso: one segment and +1 on the block (95 ms). */
  gainStepMs: number;
  /** Time per lost Pulso on the block count (130 ms). */
  lossStepMs: number;
  /**
   * Upper bound for the whole count; with a large net each step gets shorter so the count never
   * lasts longer than this (provisional, pending PO).
   */
  maxCountMs: number;
  /** Full ring held before the aura close pulse (200 ms). */
  closeHoldMs: number;
  /** The single aura close pulse: ring grows 6% and back, soft vibration (600 ms). */
  pulseMs: number;
  /**
   * After the pulse, until the number jumps to the final aura (150 ms). The number fades out in
   * this time and back in during the same time after the jump (300 ms in all, H21).
   */
  numberSwapMs: number;
  /** The ring empties before the rest is filled (500 ms). */
  emptyMs: number;
  /** The center lights up in `brand-soft` (200 ms fade, H21). */
  centerFadeInMs: number;
  /** The lit center goes off while the ring drains (400 ms fade, H21). */
  centerFadeOutMs: number;
  /** Each segment retracts while the ring drains (200 ms, H21). */
  drainSegmentMs: number;
  /** Delay between segments while the ring drains, from the last one to the first (6 ms, H21). */
  drainStaggerMs: number;
  /** After the count, until gained segments turn `brand` and the message shows (400 ms). */
  settleMs: number;
  /** After the message, until "Continuar" appears (500 ms). */
  dockDelayMs: number;
  /** Fade of the prize and achievements blocks (400 ms, H20, provisional). */
  extrasAppearMs: number;
  /** From the settled result to the achievements block (300 ms, H20, provisional). */
  extrasGapMs: number;
};

export type MatchEndOutcome =
  /** Played until the match was resolved. */
  | 'finished'
  /** Was expelled earlier (bag at 0): nothing comes back, the entry fee is lost (PO 25/11/2026). */
  | 'expelled';

/** Why the match was resolved. */
export type MatchEndReason =
  /** It reached the end of day 5 with at least 2 players standing: the prize applies. */
  | 'completed'
  /** Only one player (or none) was left standing: no prize. */
  | 'last-standing';

/** The prize of the 1st place (H20), already split among tied winners and rounded down. */
export type MatchEndPrize = {
  /** Pulsos this player gets (e.g. 150, or 37 with 4 tied). */
  amount: number;
  /** How many winners share it; 1 when it is not split. */
  splitAmong: number;
};

/**
 * Non-monetary achievements (H20), computed by the server. Each one is null when there is
 * nothing to show (its row is left out). Definitions provisional, pending PO.
 */
export type MatchEndAchievements = {
  /** The day with the highest net of the match ("Mejor día"), shown even when 0 or negative. */
  bestDay: { day: number; net: number } | null;
  /** The largest amount put on a single question or card ("Tu mayor riesgo"). */
  biggestRisk: { amount: number } | null;
  /** Correct answers of the whole match ("Aciertos"). */
  correctAnswers: { correct: number; total: number } | null;
};

export type MatchEnd = {
  matchId: string;
  title: string;
  outcome: MatchEndOutcome;
  /** Final position, ties already resolved by the server. */
  position: number;
  playerCount: number;
  /** The position is shared with other players. */
  sharedPosition: boolean;
  /** Net of the match from the Pulsos ledger, WITHOUT the prize (PO 25/11/2026). */
  net: number;
  endReason: MatchEndReason;
  /** Names of the 1st place (several when tied); "Vos" never appears here. */
  winners: string[];
  /** This player is among the winners. */
  isWinner: boolean;
  /** Null when there is no prize (not 1st, or the match ended with one player standing). */
  prize: MatchEndPrize | null;
  /**
   * The prize is already in the `after` balance (N7): the ring goes through it after the net.
   * When false, the prize block shows and the ring does not move for it.
   */
  prizeIncludedInBalance: boolean;
  achievements: MatchEndAchievements;
  /** Free balance before paying the entry fee: the starting point marker. */
  before: AuraBalance;
  /** Free balance once the final bag (and the prize, if included) came back (final). */
  after: AuraBalance;
  /** Pulsos per aura, from the rules config. */
  pulsosPerAura: number;
  /** Reported by the server; not shown until the emblem has a design (gap of the map). */
  emblemChanged: boolean;
  timings: MatchEndTimings;
};

export interface MatchEndSource {
  /** Ids of the resolved matches whose end screen is ready to show, in the server's order. */
  getPendingMatchEnds(): Promise<string[]>;
  getMatchEnd(matchId: string): Promise<MatchEnd>;
  /** The player tapped "Continuar": the screen does not open by itself again. */
  markMatchEndSeen(matchId: string): Promise<void>;
}
