/**
 * Session ids of the mock server, built and parsed only here until the Supabase backend exists
 * (the real server sends opaque ids). The session start mock opens one session per match and
 * day (`mock-session-<matchId>`); the admin quick mode (H23) opens one per session number
 * (`mock-session-<matchId>-session-<n>`).
 */
const PREFIX = 'mock-session-';
const SESSION_NUMBER_SUFFIX = /-session-(\d+)$/;

/** Id of the session of `matchId`; with `session`, the quick mode id of that session number. */
export function mockSessionIdFor(matchId: string, session?: number): string {
  const base = `${PREFIX}${matchId}`;
  return session === undefined ? base : `${base}-session-${session}`;
}

/**
 * The match and, for a quick mode id, the session number carried by a mock session id. An id
 * without the mock prefix is taken as the match id itself.
 */
export function parseMockSessionId(sessionId: string): { matchId: string; session: number | null } {
  const withoutPrefix = sessionId.startsWith(PREFIX) ? sessionId.slice(PREFIX.length) : sessionId;
  const suffix = SESSION_NUMBER_SUFFIX.exec(withoutPrefix);
  if (!suffix) return { matchId: withoutPrefix, session: null };
  return { matchId: withoutPrefix.slice(0, suffix.index), session: Number(suffix[1]) };
}
