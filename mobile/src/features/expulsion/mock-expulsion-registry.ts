import type { ExpulsionNotice } from './expulsion-source';

/**
 * In-memory stand-in for the server's record of expulsions, shared by the mock adapters until
 * the Supabase backend exists (H18), like `mock-session-registry.ts` for sessions:
 * - the question mock records an expulsion when a question empties the total bag;
 * - the Match detail mock records one when "ganar la sesión" empties it after the session;
 * - the Match detail and home mocks read it to report the player as out of the match;
 * - the expulsion mock reads it to show the sheet once and marks it as seen.
 * Nothing here moves Pulsos.
 */
type MockExpulsion = { notice: ExpulsionNotice; seen: boolean };

const byMatch = new Map<string, MockExpulsion>();

/** The "server" expelled the player from `notice.matchId`. Idempotent: the first record wins. */
export function recordMockExpulsion(notice: ExpulsionNotice, seen = false): void {
  if (byMatch.has(notice.matchId)) return;
  byMatch.set(notice.matchId, { notice, seen });
}

/** The expulsion of `matchId` (seen or not); null when the player is still in the match. */
export function mockExpulsionFor(matchId: string): ExpulsionNotice | null {
  return byMatch.get(matchId)?.notice ?? null;
}

/** The expulsion of `matchId` while its sheet has not been seen. */
export function pendingMockExpulsion(matchId: string): ExpulsionNotice | null {
  const record = byMatch.get(matchId);
  return record && !record.seen ? record.notice : null;
}

export function markMockExpulsionSeen(matchId: string): void {
  const record = byMatch.get(matchId);
  if (record) record.seen = true;
}

/** Tests only: forgets every expulsion. */
export function resetMockExpulsionRegistry(): void {
  byMatch.clear();
}
