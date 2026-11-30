/**
 * Port for the home match cards. Server-shaped: bag, net, standing (ties already
 * resolved), expulsion and whether the session window is open all come computed by
 * the server; the app only renders them and counts down to `closesAt`.
 */
export type MatchAvatar = {
  initials: string;
  tone: 'brand' | 'sky' | 'coral' | 'sun' | 'violet';
};

/** `ranked`: shared positions already resolved (1º, 2º, 2º, 4º). `all-even`: everyone still at 0. */
export type MatchStanding = { kind: 'ranked'; position: number } | { kind: 'all-even' };

/**
 * - `playable`: today's session window is open and the player has not played it yet.
 * - `closed`: the window closed (server-informed); no "Jugar".
 * - `out`: the player ran out of Pulsos and is out of the match (takes priority over `closed`).
 */
export type MatchCardStatus = 'playable' | 'closed' | 'out';

export type MatchCardData = {
  id: string;
  title: string;
  playerCount: number;
  /** First avatars to stack on the card (the server picks which ones). */
  avatars: MatchAvatar[];
  day: number;
  totalDays: number;
  /** Close of today's session window, ISO 8601 from the server. */
  closesAt: string;
  /** Pulsos in the match bag, as delivered (never derived from the entry cost). */
  bag: number;
  /** Net result of the match so far, signed. */
  net: number;
  standing: MatchStanding;
  status: MatchCardStatus;
  /**
   * H23: the admin marked the match as quick (server config). `day` is then the session number
   * ("Sesión N de 5"). Absent means a normal match.
   */
  fastMode?: boolean;
  /**
   * H16/H22: today's session was started before the window closed. A `closed` card with a
   * started session is not a missed session (the missing questions count as wrong, like the
   * Match detail), so it shows no missed session notice. Absent means not started.
   */
  sessionStarted?: boolean;
};

/**
 * Compact "Jugada hoy" card (H3): the player already played today's session.
 * Standing, cumulative correct answers (whole match, not today's) and the next opening
 * come from the server; the app only formats `nextSessionOpensAt` in local time.
 */
export type PlayedTodayCardData = {
  id: string;
  title: string;
  avatars: MatchAvatar[];
  day: number;
  totalDays: number;
  standing: MatchStanding;
  /** Correct answers accumulated over the whole match. */
  correctAnswers: number;
  /** Absolute instant (ISO 8601) when the next session opens. */
  nextSessionOpensAt: string;
  status: 'played-today';
  /**
   * H23: quick match (server config). `day` is the session just played ("Sesión N de 5") and
   * there is no waiting for an opening: `nextSessionOpensAt` is not shown. Absent: normal match.
   */
  fastMode?: boolean;
  /**
   * H23, quick match only: the next session can be drawn now ("Descubrir tema"). False after the
   * last session (the match resolves once everyone finishes).
   */
  nextSessionReady?: boolean;
};

/** Any card on the home list. `status` tells which shape it is. */
export type HomeMatch = MatchCardData | PlayedTodayCardData;

export interface MatchCardsSource {
  /** Cards in display order: the server puts the ones the player has to play first. */
  getMatchCards(): Promise<HomeMatch[]>;
}
