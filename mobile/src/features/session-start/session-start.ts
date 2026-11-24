/**
 * Pure logic of "Jugar la sesión" (H10). Builds what the app sends and decides the button
 * state; it never computes reserves or balances (the server does).
 */
import type { AtLeastTier } from '../topic-stakes/topic-stakes-source';
import { effectiveThreshold, type SavedStakes } from '../topic-stakes/topic-stakes';

import type { TopicStakesPayload } from './session-start-source';

/** Silent retries before the error block (R1: "Jugar la sesión" retries 2 times). */
export const AUTO_RETRIES = 2;

/**
 * Kept amounts as the server expects them. "Al menos X" with 0 is not sent: nothing is at
 * stake there (provisional; whether a threshold with 0 is sent is still open).
 */
export function buildStakesPayload(
  saved: SavedStakes,
  savedThreshold: number | null,
  tiers: readonly AtLeastTier[],
): TopicStakesPayload {
  const atLeastAmount = saved['at-least'];
  return {
    winSession: saved['win-session'],
    atLeast:
      atLeastAmount > 0 && tiers.length > 0
        ? { threshold: effectiveThreshold(savedThreshold, tiers), amount: atLeastAmount }
        : null,
  };
}

/**
 * Runs `task` and, if it throws, runs it again up to `retries` more times. Each call should
 * carry the same idempotency key so the server never reserves twice.
 */
export async function runWithRetries<T>(task: () => Promise<T>, retries: number = AUTO_RETRIES): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await task();
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

/**
 * State of "Jugar la sesión":
 * - `idle`: not sent yet.
 * - `sending`: waiting for the server (also during the silent retries).
 * - `error`: the retries failed; the kept amounts stay and "Reintentar" sends them again.
 * - `rejected`: the server rejected the total and sent the real bag; same block as `error`.
 * - `closed`: the window closed before the tap; nothing was reserved (R6).
 * - `started`: session open; the screen leaves for the first question.
 */
export type SessionStartStatus = 'idle' | 'sending' | 'error' | 'rejected' | 'closed' | 'started';

/** Whether the stakes context of the confidence section is on screen. */
export type StakesLoadStatus = 'idle' | 'loading' | 'error' | 'ready';

/**
 * "Jugar la sesión" is enabled only with the bag known (H8/H9 loaded) and nothing in flight.
 * While the stakes load or fail the player cannot see what is at stake (provisional).
 */
export function isPlayDisabled(stakesLoad: StakesLoadStatus, start: SessionStartStatus): boolean {
  if (stakesLoad !== 'ready') return true;
  return start === 'sending' || start === 'started' || start === 'closed' || start === 'error' || start === 'rejected';
}

/** Topic cards stay closed and cannot change while sending and once settled (H10). */
export function areStakesLocked(start: SessionStartStatus): boolean {
  return start === 'sending' || start === 'started' || start === 'closed';
}

/** Whether the main `brand` button is shown: after the window closed the only way is back. */
export function showsPlayButton(start: SessionStartStatus): boolean {
  return start !== 'closed';
}

/** Error block above the button for each failed state (DS "Carga y error", R1 and R6). */
export type StartErrorBlock = { message: string; action: 'retry' | 'back-to-match'; actionLabel: string };

export const CONNECTION_ERROR_MESSAGE = 'No pudimos conectarnos. Revisá tu conexión y probá de nuevo.';
export const SESSION_CLOSED_MESSAGE = 'Esta sesión ya cerró. No se movieron pulsos.';

export function getStartErrorBlock(start: SessionStartStatus): StartErrorBlock | null {
  switch (start) {
    case 'error':
    case 'rejected':
      return { message: CONNECTION_ERROR_MESSAGE, action: 'retry', actionLabel: 'Reintentar' };
    case 'closed':
      return { message: SESSION_CLOSED_MESSAGE, action: 'back-to-match', actionLabel: 'Volver a la partida' };
    default:
      return null;
  }
}
