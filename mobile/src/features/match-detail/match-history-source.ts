/**
 * Port for the "Historial" tab of the Match detail (H5). Server-shaped: the days come
 * already ordered (most recent first), with the topic, the correct answers, the day net
 * from the Pulsos ledger and whether "ganar la sesión" is still pending. The app only
 * formats them: it never adds up nets nor folds the pending reserve into the net.
 */

/**
 * One summary row per past day, as decided by the server:
 * - `played`: a day the player played (closed days, plus today once the session is done).
 * - `not-played`: a day the player missed ("Día N · No jugaste").
 * - `out`: the day the player ran out of Pulsos; it is the last listed day
 *   ("Día N · Te quedaste sin pulsos"), later days are not sent.
 */
export type HistoryDay =
  | {
      kind: 'played';
      day: number;
      /** Topic of the day, e.g. "Historia". */
      topic: string;
      correctAnswers: number;
      /** Questions in the session (7 today; a config value, so it comes from the server). */
      questionCount: number;
      /** Day net in Pulsos from the ledger, signed. Never includes a pending "ganar la sesión" reserve. */
      net: number;
      /** "Ganar la sesión" not resolved yet (only possible for today, until the window closes). */
      sessionWinPending: boolean;
    }
  | { kind: 'not-played'; day: number }
  | { kind: 'out'; day: number };

export type MatchHistory = {
  matchId: string;
  /** Most recent first, as sent by the server. Empty on day 1 before playing. */
  days: HistoryDay[];
};

export interface MatchHistorySource {
  getMatchHistory(matchId: string): Promise<MatchHistory>;
}
