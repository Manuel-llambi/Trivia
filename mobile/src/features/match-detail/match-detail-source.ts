/**
 * Port for the Match detail screen (H4). Server-shaped: the ranking order, positions
 * (ties already shared: 1º, 2º, 2º, 4º), nets, correct answers, who did not play, who is
 * out and whether the session window is open all come computed by the server. The app
 * only renders them and counts down to `closesAt`.
 */
import type { MatchAvatar } from '@/features/home/match-cards-source';

/**
 * State of a participant in the match, decided by the server:
 * - `active`: played the sessions so far.
 * - `inactive`: missed `daysMissed` sessions (row dimmed, "No jugó N días").
 * - `out`: ran out of Pulsos and is out of the match (row dimmed, "Sin pulsos", N8).
 */
export type ParticipantStatus =
  | { kind: 'active' }
  | { kind: 'inactive'; daysMissed: number }
  | { kind: 'out' };

/** One leaderboard row. The competitor is a "participant" (a user today, maybe a team later). */
export type RankingEntry = {
  participantId: string;
  /** Shared position already resolved by the server (ties repeat the number). */
  position: number;
  name: string;
  initials: string;
  tone: MatchAvatar['tone'];
  /** Correct answers over the whole match: a fact, never the ranking criterion. */
  correctAnswers: number;
  /** Pulsos in the match bag. */
  bag: number;
  /** The signed-in player's own row ("Vos"). */
  isMe: boolean;
  status: ParticipantStatus;
};

/**
 * Today's session for the signed-in player:
 * - `to-play`: not played yet (can play while the window is open).
 * - `in-session`: today's session started and still has questions (the player left or lost
 *   the connection, H16); `openSessionId` says which one to go back to.
 * - `played-today`: already played today's session.
 * - `out`: expelled from the match (no play button, ranking still shown).
 */
export type MyMatchStatus = 'to-play' | 'in-session' | 'played-today' | 'out';

/** Whether today's session window is open, as reported by the server. */
export type WindowStatus = 'open' | 'closed';

export type MatchDetail = {
  id: string;
  title: string;
  day: number;
  totalDays: number;
  playerCount: number;
  /** Close of today's session window, ISO 8601 from the server. */
  closesAt: string;
  windowStatus: WindowStatus;
  myStatus: MyMatchStatus;
  /** Today's open session when `myStatus` is `in-session` (H16); null otherwise. */
  openSessionId: string | null;
  /** Own position (frozen when out), ties resolved by the server. */
  myPosition: number;
  /** Net of the whole match so far, signed (N8: "Tu puesto" always shows the match net). */
  myNet: number;
  /** Rows in display order, as sent by the server. */
  ranking: RankingEntry[];
  /**
   * H23: the admin marked the match as quick (server config). `day` is then the session number
   * ("Sesión N de 5"). Absent means a normal match.
   */
  fastMode?: boolean;
  /**
   * H23, quick match only: the player finished `day` and the next session can be drawn right
   * away ("Descubrir tema" instead of waiting for the next opening). False after the last one.
   */
  nextSessionReady?: boolean;
};

export interface MatchDetailSource {
  getMatchDetail(matchId: string): Promise<MatchDetail>;
}
