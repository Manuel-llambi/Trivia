/**
 * Port for "Jugar la sesión" (H10). The app only sends the topic stakes kept with "Guardar";
 * the server validates them against the bag, reserves them, writes them to the Pulsos
 * ledger, opens the session and starts the first question timer. Nothing here moves Pulsos.
 */

/** Topic stakes as the app sends them. Amounts in whole Pulsos. */
export type TopicStakesPayload = {
  /** "Ganar la sesión". 0 means nothing at stake. */
  winSession: number;
  /** "Acertar al menos X de las 7". Null when nothing is at stake there. */
  atLeast: { threshold: number; amount: number } | null;
};

export type StartSessionRequest = {
  matchId: string;
  /**
   * Idempotency key: the same key on a retry or a double tap lets the server answer the
   * first result instead of reserving the same amounts twice.
   */
  requestId: string;
  stakes: TopicStakesPayload;
};

/**
 * Server answer. A network failure rejects the promise instead (the app retries).
 * - `started`: session open, stakes reserved; the first question is already timed.
 * - `window-closed`: the day's window closed before the tap; nothing was reserved (R6).
 * - `insufficient-pulsos`: the total is above the bag; nothing was reserved. Carries the
 *   real bag so the chip can follow it.
 */
export type StartSessionResult =
  | { status: 'started'; matchId: string; sessionId: string; reservedPulsos: number; availablePulsos: number }
  | { status: 'window-closed'; matchId: string }
  | { status: 'insufficient-pulsos'; matchId: string; availablePulsos: number };

export interface SessionStartSource {
  startSession(request: StartSessionRequest): Promise<StartSessionResult>;
}
