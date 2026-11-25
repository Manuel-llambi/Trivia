/**
 * Pure text helpers for the compact "Jugada hoy" card (H3). They only format server
 * values; the next opening instant is converted to the phone's local time.
 */
import { formatOrdinal } from './match-card-format';
import type { MatchStanding } from './match-cards-source';

const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * MINUTE_MS;
/** Beyond this many days a weekday name would be ambiguous, so a date is used. */
const WEEKDAY_RANGE_DAYS = 6;

const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'] as const;

const pad2 = (value: number) => String(value).padStart(2, '0');

const startOfLocalDay = (ms: number) => {
  const date = new Date(ms);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
};

/** Local wall-clock time, 24 h: "00:00". */
function formatLocalTime(date: Date): string {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

/** Remaining time rounded up to whole minutes: "3 h 20 min", "3 h", "45 min" (never "0 min"). */
function formatRemaining(remainingMs: number): string {
  const totalMinutes = Math.max(1, Math.ceil(remainingMs / MINUTE_MS));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} min`;
  if (minutes === 0) return `${hours} h`;
  return `${hours} h ${minutes} min`;
}

/**
 * Next session opening relative to `nowMs`, in the phone's local time (PO, 2026-11-23):
 * - same calendar day: "Abre en 3 h 20 min" (countdown);
 * - next day: "Abre mañana 00:00";
 * - later in the week: "Abre el jueves 00:00";
 * - further (provisional, not expected with daily sessions): "Abre el 30/11 00:00".
 */
export function formatNextOpening(opensAt: string, nowMs: number): string {
  const opensMs = Date.parse(opensAt);
  const opens = new Date(opensMs);
  // Rounded so a DST day (23 h or 25 h) still counts as one calendar day.
  const dayDiff = Math.round((startOfLocalDay(opensMs) - startOfLocalDay(nowMs)) / DAY_MS);

  if (dayDiff <= 0) return `Abre en ${formatRemaining(opensMs - nowMs)}`;
  if (dayDiff === 1) return `Abre mañana ${formatLocalTime(opens)}`;
  if (dayDiff <= WEEKDAY_RANGE_DAYS) return `Abre el ${WEEKDAYS[opens.getDay()]} ${formatLocalTime(opens)}`;
  return `Abre el ${opens.getDate()}/${opens.getMonth() + 1} ${formatLocalTime(opens)}`;
}

/** Cumulative correct answers of the match: "11 aciertos", "1 acierto". */
export function formatCorrectAnswers(count: number): string {
  return count === 1 ? '1 acierto' : `${count} aciertos`;
}

/** Standing in the summary line: "Vas 2º"; provisional "Todos 0" while everyone is even. */
export function formatPlayedStanding(standing: MatchStanding): string {
  return standing.kind === 'all-even' ? 'Todos 0' : `Vas ${formatOrdinal(standing.position)}`;
}

/**
 * Summary line: "Vas 2º · 11 aciertos · Abre mañana 00:00". A quick match (H23) has no opening
 * to wait for, so the line ends at the correct answers ("Descubrir tema" goes below it).
 */
export function formatPlayedSummary(
  standing: MatchStanding,
  correctAnswers: number,
  opensAt: string,
  nowMs: number,
  fastMode = false,
): string {
  const parts = [formatPlayedStanding(standing), formatCorrectAnswers(correctAnswers)];
  if (!fastMode) parts.push(formatNextOpening(opensAt, nowMs));
  return parts.join(' · ');
}

/**
 * Accessible label for the whole pressable compact card (provisional format), e.g.
 * "Los del laburo, jugada hoy, Día 2 de 5. Vas 2º, 11 aciertos, Abre mañana 00:00".
 * Quick match (H23): "Trivia de los viernes, jugada hoy, modo rápido, Sesión 3 de 5. Vas 2º,
 * 11 aciertos" (no opening; the "Descubrir tema" button is read on its own).
 */
export function buildPlayedCardA11yLabel(
  title: string,
  dayText: string,
  standing: MatchStanding,
  correctAnswers: number,
  opensAt: string,
  nowMs: number,
  fastMode = false,
): string {
  const head = fastMode ? `${title}, jugada hoy, modo rápido, ${dayText}` : `${title}, jugada hoy, ${dayText}`;
  const facts = [formatPlayedStanding(standing), formatCorrectAnswers(correctAnswers)];
  if (!fastMode) facts.push(formatNextOpening(opensAt, nowMs));
  return `${head}. ${facts.join(', ')}`;
}
