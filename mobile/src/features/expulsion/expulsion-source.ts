/**
 * Port for the expulsion sheet (H18). The server decides everything: it evaluates the total
 * bag once the reservations are resolved (0 available with Pulsos reserved on the topic is not
 * an expulsion), expels the player, freezes the result, computes the final position and the
 * reflection figures, and remembers whether the sheet was already seen. The app only shows it.
 */

/** When the bag reached 0. */
export type ExpulsionMoment =
  /** At the result of the question that emptied the bag: the sheet appears in the session. */
  | 'mid-session'
  /** When "ganar la sesión" resolved after the session: the sheet appears on opening the match. */
  | 'win-session-resolution';

/**
 * Reflection figures, already computed by the server ("Tus 3 preguntas de mayor riesgo sumaron
 * el 80% de tu bolsa"). The app never derives them from the answers.
 */
export type ExpulsionReflection = {
  /** How many of the riskiest questions the sentence talks about (1 or more). */
  riskiestCount: number;
  /** Whole percentage of the bag those questions added up to. */
  bagSharePercent: number;
};

/** An expulsion the player has not seen yet. */
export type ExpulsionNotice = {
  matchId: string;
  moment: ExpulsionMoment;
  /** Final (frozen) position, ties already resolved by the server. */
  finalPosition: number;
  /** Null when the server has no figures to show (the block is left out). */
  reflection: ExpulsionReflection | null;
};

export interface ExpulsionSource {
  /** The unseen expulsion of `matchId`; null when there is none or it was already seen. */
  getPendingExpulsion(matchId: string): Promise<ExpulsionNotice | null>;
  /** The player closed the sheet: it does not open by itself again. */
  markExpulsionSeen(matchId: string): Promise<void>;
}
