/**
 * Port for the Day summary (H17), shown after the last question of the session. Server-shaped:
 * every figure comes computed by the server (correct answers, the "al menos X" and "ganar la
 * sesión" settlements, the day net from the Pulsos ledger, the bag, the position and the
 * ranking). The app only formats what it receives: it never adds up nets, pays a stake or
 * decides a tie.
 */
import type { RankingEntry } from '@/features/match-detail/match-detail-source';

/**
 * "Acertar al menos X de las 7", settled when the player finished the 7 questions.
 * Null in `DaySummary` when nothing was staked on it (H10 sends no threshold with 0).
 */
export type AtLeastResult = {
  threshold: number;
  /** Questions in the session (configuration; 7 in the MVP). */
  questionCount: number;
  reached: boolean;
  /** Net written to the ledger, signed: payout minus stake when reached, minus the stake when not. */
  net: number;
};

/**
 * "Ganar la sesión", settled once every player still in the match finished, or at the window
 * close. Null in `DaySummary` when nothing was staked on it.
 * - `pending`: not settled yet; its reserve is NOT part of `dayNet` (PO, 23/11/2026).
 * - `won` / `lost`: settled; `net` is already part of `dayNet`.
 * - `refunded`: fewer than 2 players played the session, the stake went back (net 0).
 */
export type WinSessionResult =
  | { status: 'pending' }
  | { status: 'won'; net: number }
  | { status: 'lost'; net: number }
  | { status: 'refunded' };

/**
 * Where the summary leads: the Match detail in a normal match (N2), or the next topic draw in
 * the admin-only quick mode (H23, N2). Decided by the server.
 */
export type MatchMode = 'normal' | 'quick';

export type DaySummary = {
  sessionId: string;
  matchId: string;
  matchTitle: string;
  day: number;
  totalDays: number;
  /** Last session of the match (day 5 in the MVP): "Los resultados salen cuando todos terminen." */
  isFinalDay: boolean;
  mode: MatchMode;
  correctAnswers: number;
  questionCount: number;
  atLeast: AtLeastResult | null;
  winSession: WinSessionResult | null;
  /** Day net from the ledger, signed; only what is already settled (no pending reserve). */
  dayNet: number;
  /** Match bag after the day, as reported by the server. */
  bag: number;
  /** Own position now, ties already resolved by the server. */
  myPosition: number;
  /** Net of the whole match so far (N8: "Tu puesto" always shows the match net). */
  matchNet: number;
  /** Rows in display order, as sent by the server. */
  ranking: RankingEntry[];
};

export interface DaySummarySource {
  getDaySummary(sessionId: string): Promise<DaySummary>;
}
