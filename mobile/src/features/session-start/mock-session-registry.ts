/**
 * In-memory stand-in for the server's record of today's sessions, shared by the mock adapters
 * until the Supabase backend exists (H16). The real server knows which session of a match is
 * open, so the Match detail can send the player straight back into it; the mocks are separate
 * modules, so they meet here:
 * - the session start mock records a session as open when it starts it (H10);
 * - the question mock records it as complete when the player moves on from the last question;
 * - the Match detail mock reads it to report an open session or a session played today.
 * Nothing here moves Pulsos.
 */
export type MockSessionStatus = { status: 'open'; sessionId: string } | { status: 'complete'; sessionId: string };

const byMatch = new Map<string, MockSessionStatus>();
const matchBySession = new Map<string, string>();
/** Finished sessions per match (H23: quick mode plays several sessions of a match in a row). */
const completedByMatch = new Map<string, Set<string>>();

/** The session start mock opened `sessionId` for `matchId`. */
export function recordSessionOpened(matchId: string, sessionId: string): void {
  const known = byMatch.get(matchId);
  // Starting again never reopens a finished session (idempotent, like the server).
  if (known?.status === 'complete' && known.sessionId === sessionId) return;
  byMatch.set(matchId, { status: 'open', sessionId });
  matchBySession.set(sessionId, matchId);
}

/** The player moved on from the last question of `sessionId`. */
export function recordSessionCompleted(sessionId: string): void {
  const matchId = matchBySession.get(sessionId);
  if (matchId === undefined) return;
  byMatch.set(matchId, { status: 'complete', sessionId });
  const completed = completedByMatch.get(matchId) ?? new Set<string>();
  completed.add(sessionId);
  completedByMatch.set(matchId, completed);
}

/** How many sessions of `matchId` the player finished in this run (H23). */
export function completedSessionCountFor(matchId: string): number {
  return completedByMatch.get(matchId)?.size ?? 0;
}

/** Today's session of `matchId`, as the server would report it; null when none started. */
export function sessionStatusFor(matchId: string): MockSessionStatus | null {
  return byMatch.get(matchId) ?? null;
}

/**
 * The match of `sessionId` (H18: the question mock records an expulsion per match). A session
 * opened in an earlier run is not in memory, so it falls back to the `mock-session-<matchId>`
 * naming of the session start mock.
 */
export function matchIdForSession(sessionId: string): string {
  // Quick mode ids carry the session number (`mock-session-<matchId>-session-<n>`, H23).
  return matchBySession.get(sessionId) ?? sessionId.replace(/^mock-session-/, '').replace(/-session-\d+$/, '');
}

/** Tests only: forgets every session. */
export function resetMockSessionRegistry(): void {
  byMatch.clear();
  matchBySession.clear();
  completedByMatch.clear();
}
