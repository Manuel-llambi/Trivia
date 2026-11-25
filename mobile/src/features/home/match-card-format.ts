/**
 * Pure text helpers for MatchCard. They only build copy from server values:
 * none of them computes Pulsos, standings or whether a window is open.
 */
import type { MatchCardData, MatchCardStatus, MatchStanding } from './match-cards-source';

export type NetTone = 'gain' | 'loss' | 'muted';

const pad2 = (value: number) => String(value).padStart(2, '0');

/** Remaining time as HH:MM:SS, floored to whole seconds and clamped at 00:00:00. */
export function formatCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
}

/** Spanish masculine ordinal with "º" (the references' "2o" is a typo). */
export function formatOrdinal(position: number): string {
  return `${position}º`;
}

export function formatPulsos(amount: number): string {
  return amount === 1 ? '1 pulso' : `${amount} pulsos`;
}

/**
 * Match net split into the signed figure and its words, so a screen can size them apart
 * ("+24" big, "pulsos ganados" small in Match detail). Zero has no figure: "sin cambios".
 */
export type NetParts = { amount: string | null; words: string; tone: NetTone };

export function formatNetParts(net: number): NetParts {
  if (net === 0) return { amount: null, words: 'sin cambios', tone: 'muted' };
  const abs = Math.abs(net);
  const noun = abs === 1 ? 'pulso' : 'pulsos';
  if (net > 0) return { amount: `+${abs}`, words: `${noun} ${abs === 1 ? 'ganado' : 'ganados'}`, tone: 'gain' };
  return { amount: `-${abs}`, words: `${noun} ${abs === 1 ? 'perdido' : 'perdidos'}`, tone: 'loss' };
}

/** Net line under the bag: signed and colored; zero is neutral; out of the match reads "sin pulsos". */
export function formatNet(net: number, status: MatchCardStatus): { text: string; tone: NetTone } {
  if (status === 'out') return { text: 'sin pulsos', tone: 'muted' };
  const parts = formatNetParts(net);
  return { text: parts.amount === null ? parts.words : `${parts.amount} ${parts.words}`, tone: parts.tone };
}

/** Position value: "Vas 2º", "Quedaste 4º" when out, "Todos 0" while everyone is even. */
export function formatStanding(standing: MatchStanding, status: MatchCardStatus): string {
  if (standing.kind === 'all-even') return 'Todos 0';
  const ordinal = formatOrdinal(standing.position);
  return status === 'out' ? `Quedaste ${ordinal}` : `Vas ${ordinal}`;
}

/**
 * Notice for a session window that closed without the player playing it (H22, N5).
 * Same voice as R6: no blame, no red, says the bag was not touched.
 */
export const MISSED_SESSION_MESSAGE = 'Esta sesión cerró sin jugarse. No se movieron pulsos.';

/**
 * Home card side of the H22 rule (the Match detail side is `detailShowsMissedSessionNotice`):
 * a full card reported `closed` by the server is a session the player did not play, unless the
 * server reports it was started (H16: it counts as played). A played one comes as the compact
 * "Jugada hoy" card (H3) and an expelled one as `out` (N4 priority).
 */
export function cardShowsMissedSessionNotice(card: Pick<MatchCardData, 'status' | 'sessionStarted'>): boolean {
  return card.status === 'closed' && !card.sessionStarted;
}

export function formatPlayerCount(count: number): string {
  return count === 1 ? '1 jugador' : `${count} jugadores`;
}

/**
 * Step of the match: "Día 3 de 5"; in the admin quick mode (H23, PO 23/11/2026) the sessions
 * do not follow days, so "Sesión 3 de 5". The number always comes from the server.
 */
export function formatDay(day: number, totalDays: number, fastMode = false): string {
  return fastMode ? `Sesión ${day} de ${totalDays}` : `Día ${day} de ${totalDays}`;
}

/** H23: chip of a quick match (neutral `surface-2`, `label` uppercases it: "MODO RÁPIDO"). */
export const FAST_MODE_LABEL = 'Modo rápido';

/**
 * Accessible label for the gray block (provisional format), e.g.
 * "Tu bolsa: 62 pulsos, ganaste 12 pulsos, vas 2º".
 */
export function buildResultA11yLabel(
  bag: number,
  net: number,
  standing: MatchStanding,
  status: MatchCardStatus,
): string {
  let result: string;
  if (status === 'out') result = 'sin pulsos';
  else if (net > 0) result = `ganaste ${formatPulsos(net)}`;
  else if (net < 0) result = `perdiste ${formatPulsos(-net)}`;
  else result = 'sin cambios';

  let position: string;
  if (standing.kind === 'all-even') position = 'todos en 0';
  else position = `${status === 'out' ? 'quedaste' : 'vas'} ${formatOrdinal(standing.position)}`;

  return `Tu bolsa: ${formatPulsos(bag)}, ${result}, ${position}`;
}
