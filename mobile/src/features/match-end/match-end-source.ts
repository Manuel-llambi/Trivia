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
  /** After the pulse, until the number jumps to the final aura (150 ms). */
  numberSwapMs: number;
  /** The ring empties before the rest is filled (500 ms). */
  emptyMs: number;
  /** After the count, until gained segments turn `brand` and the message shows (400 ms). */
  settleMs: number;
  /** After the message, until "Continuar" appears (500 ms). */
  dockDelayMs: number;
};

export type MatchEndOutcome =
  /** Played until the match was resolved. */
  | 'finished'
  /** Was expelled earlier (bag at 0): nothing comes back, the entry fee is lost (PO 25/11/2026). */
  | 'expelled';

export type MatchEnd = {
  matchId: string;
  title: string;
  outcome: MatchEndOutcome;
  /** Final position, ties already resolved by the server. */
  position: number;
  playerCount: number;
  /** The position is shared with other players. */
  sharedPosition: boolean;
  /** Net of the match from the Pulsos ledger (after minus before). */
  net: number;
  /** Free balance before paying the entry fee: the starting point marker. */
  before: AuraBalance;
  /** Free balance once the final bag came back (final). */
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
