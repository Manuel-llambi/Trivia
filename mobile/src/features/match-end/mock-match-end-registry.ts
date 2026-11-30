import { pendingMockExpulsion } from '../expulsion/mock-expulsion-registry';
import { mockFinalSessionComplete } from '../fast-mode/mock-fast-mode';
import type { MatchEnd } from './match-end-source';

/**
 * In-memory stand-in for the server's record of resolved matches and whether the player saw
 * their end screen (H19), like `mock-expulsion-registry.ts`. The mock end source records the
 * scenario here and answers from it. Nothing here moves Pulsos.
 *
 * Readiness, as the server would decide it (N3: summary, then expulsion sheet, then end):
 * - a match whose expulsion sheet is still unseen is not ready (the sheet goes first);
 * - `afterSession` matches resolve only once today's session of that match is complete (the
 *   last player standing finished day 5); in quick mode (H23), once session 5 is complete.
 */
type MockMatchEnd = { end: MatchEnd; afterSession: boolean; seen: boolean };

const byMatch = new Map<string, MockMatchEnd>();

/** The "server" resolved `end.matchId`. Idempotent: the first record wins. */
export function recordMockMatchEnd(end: MatchEnd, { afterSession = false } = {}): void {
  if (byMatch.has(end.matchId)) return;
  byMatch.set(end.matchId, { end, afterSession, seen: false });
}

function isReady({ end, afterSession, seen }: MockMatchEnd): boolean {
  if (seen) return false;
  if (pendingMockExpulsion(end.matchId)) return false;
  if (afterSession && !mockFinalSessionComplete(end.matchId)) return false;
  return true;
}

/** Ids of the unseen end screens ready to show, in the order they were resolved. */
export function pendingMockMatchEndIds(): string[] {
  return [...byMatch.values()].filter(isReady).map((record) => record.end.matchId);
}

/** The end of `matchId` (seen or not); null when the match is not resolved. */
export function mockMatchEndFor(matchId: string): MatchEnd | null {
  return byMatch.get(matchId)?.end ?? null;
}

export function markMockMatchEndSeen(matchId: string): void {
  const record = byMatch.get(matchId);
  if (record) record.seen = true;
}

/** Tests only: forgets every resolved match. */
export function resetMockMatchEndRegistry(): void {
  byMatch.clear();
}
