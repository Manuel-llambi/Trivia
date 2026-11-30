/**
 * Pure text helpers for the Match detail (H4). They only build copy and pick what to show
 * from server values: none of them computes Pulsos, positions, ties or the window state.
 */
import { formatNetParts, formatOrdinal, formatPlayerCount, formatPulsos } from '@/features/home/match-card-format';
import { formatCorrectAnswers } from '@/features/home/played-card-format';

import type { MyMatchStatus, ParticipantStatus, RankingEntry, WindowStatus } from './match-detail-source';

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;

/**
 * Time left to the window close, like the reference "Cierra en 6 h" (provisional format,
 * map H4 gap): whole hours rounded down from 1 h; below that, minutes rounded up (never "0 min").
 */
export function formatClosingIn(remainingMs: number): string {
  if (remainingMs >= HOUR_MS) return `Cierra en ${Math.floor(remainingMs / HOUR_MS)} h`;
  return `Cierra en ${Math.max(1, Math.ceil(remainingMs / MINUTE_MS))} min`;
}

/** Header line: "6 jugadores · Cierra en 6 h"; once closed only the player count (the chip says "Cerrada"). */
export function formatHeaderSubtitle(playerCount: number, windowStatus: WindowStatus, remainingMs: number): string {
  const players = formatPlayerCount(playerCount);
  return windowStatus === 'open' ? `${players} · ${formatClosingIn(remainingMs)}` : players;
}

/** "No jugó 2 días", singular "No jugó 1 día". */
export function formatDaysMissed(days: number): string {
  return days === 1 ? 'No jugó 1 día' : `No jugó ${days} días`;
}

/** Line under the name: correct answers, or the reason instead of them (N8). */
export function formatRowSummary(correctAnswers: number, status: ParticipantStatus): string {
  if (status.kind === 'out') return 'Sin pulsos';
  if (status.kind === 'inactive') return formatDaysMissed(status.daysMissed);
  return formatCorrectAnswers(correctAnswers);
}

/** The own row is always called "Vos". */
export function formatRowName(entry: Pick<RankingEntry, 'name' | 'isMe'>): string {
  return entry.isMe ? 'Vos' : entry.name;
}

/** Rows that are dimmed (`data-out`): out of the match or did not play. */
export function isDimmedRow(status: ParticipantStatus): boolean {
  return status.kind !== 'active';
}

/** Accessible label of a row, e.g. "2º, Martín, 16 aciertos, 112 pulsos". Nothing relies on color. */
export function buildRowA11yLabel(entry: RankingEntry): string {
  return [
    formatOrdinal(entry.position),
    formatRowName(entry),
    formatRowSummary(entry.correctAnswers, entry.status),
    formatPulsos(entry.bag),
  ].join(', ');
}

/** Accessible label of the "Tu puesto" card, e.g. "Tu puesto: 3º, ganaste 24 pulsos". */
export function buildMyStandingA11yLabel(position: number, net: number): string {
  let result: string;
  if (net > 0) result = `ganaste ${formatPulsos(net)}`;
  else if (net < 0) result = `perdiste ${formatPulsos(-net)}`;
  else result = formatNetParts(0).words;
  return `Tu puesto: ${formatOrdinal(position)}, ${result}`;
}

export type BottomAction = 'play' | 'resume' | 'view-ranking' | 'discover-topic' | 'none';

/**
 * Button at the foot of the screen, from server flags:
 * - "Jugar la sesión" only when it is my turn and the window is open;
 * - session started and still open (H16): the same button goes back into it (`resume`);
 * - window closed without having played: `neutral` "Ver ranking" (R6);
 * - played today, out of the match, or a started session whose window closed (the missing
 *   questions count as wrong, so it counts as played): no button (the ranking stays visible);
 * - quick match (H23) whose session was just played and whose next one the server reports
 *   ready: `brand` "Descubrir tema" to the next draw, instead of waiting for the next opening.
 */
export function getBottomAction(
  windowStatus: WindowStatus,
  myStatus: MyMatchStatus,
  fastNextSessionReady = false,
): BottomAction {
  if (myStatus === 'played-today' && fastNextSessionReady) return 'discover-topic';
  if (myStatus === 'in-session') return windowStatus === 'open' ? 'resume' : 'none';
  if (myStatus !== 'to-play') return 'none';
  return windowStatus === 'open' ? 'play' : 'view-ranking';
}

/**
 * Where "Jugar la sesión" leads (H16): with a session already open, straight to its question
 * screen, with no intermediate screen and without drawing the topic or reserving again;
 * otherwise to "Descubrí el tema de hoy" (H6).
 */
export function getPlayTarget(
  myStatus: MyMatchStatus,
  openSessionId: string | null,
): { kind: 'topic' } | { kind: 'session'; sessionId: string } {
  if (myStatus === 'in-session' && openSessionId) return { kind: 'session', sessionId: openSessionId };
  return { kind: 'topic' };
}

/** "Cerrada" chip (R6). "Fuera de la partida" takes priority over "Cerrada" (N4), so it is hidden when out. */
export function showClosedChip(windowStatus: WindowStatus, myStatus: MyMatchStatus): boolean {
  return windowStatus === 'closed' && myStatus !== 'out';
}

/**
 * Match detail side of the H22 rule (the home card side is `cardShowsMissedSessionNotice`):
 * today's window closed and the player never started the session, so the day is lost
 * (0 correct answers, no stakes, bag untouched). Shows "Esta sesión cerró sin jugarse. No se
 * movieron pulsos." Not when out (N4 priority), played today, or with a started session (H16).
 */
export function detailShowsMissedSessionNotice(windowStatus: WindowStatus, myStatus: MyMatchStatus): boolean {
  return windowStatus === 'closed' && myStatus === 'to-play';
}
