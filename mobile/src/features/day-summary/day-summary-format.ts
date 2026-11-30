/**
 * Pure text helpers for the Day summary (H17). They only build copy from server values: none
 * of them adds up nets, settles a stake or decides whether "ganar la sesión" was won.
 * Every text without a reference is provisional (map H17, "Textos de pantalla").
 */
import { formatPulsos } from '@/features/home/match-card-format';
import { formatMovement, type MovementDisplay } from '@/features/question/question-result';

import type { AtLeastResult, DaySummary, MatchMode, WinSessionResult } from './day-summary-source';

/** DS principle "Sesiones con final". */
export const DAY_DONE_TEXT = 'Listo por hoy';

/** Pending "ganar la sesión" and the day 5 notice: one sentence everywhere (N5). */
export const RESULTS_PENDING_MESSAGE = 'Los resultados salen cuando todos terminen.';

/**
 * Value of a summary row. `gain` (`brand-text`) and `loss` (`danger-text`) are signed
 * movements; `muted` (`text-muted`) is a zero or "Pendiente" (no sign, no red); `plain`
 * (`text`) is a fact with no sign, like "5 de 7" or the bag.
 */
export type SummaryTone = 'gain' | 'loss' | 'muted' | 'plain';
export type SummaryValue = { text: string; tone: SummaryTone; accessibilityLabel: string };

const fromMovement = (movement: MovementDisplay): SummaryValue => ({
  ...movement,
  tone: movement.tone === 'neutral' ? 'muted' : movement.tone,
});

/** Signed net of a row: "+5 pulsos", "-5 pulsos", or "0 pulsos" muted (R3). */
export function formatRowNet(net: number): SummaryValue {
  return fromMovement(formatMovement(net));
}

/** One label/value row of the summary card (gap "Tarjeta/filas de desglose del día"). */
export type SummaryRow = {
  key: string;
  label: string;
  /** Second line under the label, `body-sm` `text-muted`. */
  note?: string;
  value: SummaryValue;
  /** The whole row read as one element, without relying on color. */
  accessibilityLabel: string;
};

const plain = (text: string): SummaryValue => ({ text, tone: 'plain', accessibilityLabel: text });
const muted = (text: string): SummaryValue => ({ text, tone: 'muted', accessibilityLabel: text });

const rowLabel = (label: string, note: string | undefined, value: SummaryValue) =>
  [label, note, value.accessibilityLabel].filter(Boolean).join(', ');

const row = (key: string, label: string, value: SummaryValue, note?: string): SummaryRow => ({
  key,
  label,
  note,
  value,
  accessibilityLabel: rowLabel(label, note, value),
});

/** "5 de 7". */
export function formatCorrectToday(correctAnswers: number, questionCount: number): string {
  return `${correctAnswers} de ${questionCount}`;
}

/**
 * "Acertar al menos 5 de las 7" with "Acertaste al menos 5 de las 7" or "No llegaste a 5 de
 * las 7", and the settled net ("+5 pulsos", "-5 pulsos", "0 pulsos").
 */
export function buildAtLeastRow(result: AtLeastResult): SummaryRow {
  const of = `${result.threshold} de las ${result.questionCount}`;
  const note = result.reached ? `Acertaste al menos ${of}` : `No llegaste a ${of}`;
  return row('at-least', `Acertar al menos ${of}`, formatRowNet(result.net), note);
}

/**
 * "Ganar la sesión": "Pendiente" (neutral, no sign) with the N5 sentence, or the settled
 * result. With `pendingNoteShownElsewhere` (day 5 notice on screen) the pending row skips the
 * sentence so it is not read twice.
 */
export function buildWinSessionRow(result: WinSessionResult, pendingNoteShownElsewhere = false): SummaryRow {
  const label = 'Ganar la sesión';
  switch (result.status) {
    case 'pending':
      return row('win-session', label, muted('Pendiente'), pendingNoteShownElsewhere ? undefined : RESULTS_PENDING_MESSAGE);
    case 'won':
      return row('win-session', label, formatRowNet(result.net), 'Ganaste la sesión');
    case 'lost':
      return row('win-session', label, formatRowNet(result.net), 'No ganaste la sesión');
    case 'refunded':
      return row(
        'win-session',
        label,
        formatRowNet(0),
        'Jugaron menos de 2 personas: te devolvimos lo que pusiste.',
      );
  }
}

/**
 * Rows of the summary card, in order: correct answers, "al menos X" and "ganar la sesión"
 * (only when the server sends them), day net and bag.
 */
export function buildSummaryRows(summary: DaySummary): SummaryRow[] {
  const rows: SummaryRow[] = [
    row('correct', 'Aciertos de hoy', plain(formatCorrectToday(summary.correctAnswers, summary.questionCount))),
  ];
  if (summary.atLeast) rows.push(buildAtLeastRow(summary.atLeast));
  if (summary.winSession) rows.push(buildWinSessionRow(summary.winSession, showsFinalDayNotice(summary)));
  rows.push(row('day-net', 'Neto de hoy', formatRowNet(summary.dayNet)));
  rows.push(row('bag', 'Tu bolsa', plain(formatPulsos(summary.bag))));
  return rows;
}

/** Day 5: the summary does not lead to the match end, it says the results come later (N5). */
export function showsFinalDayNotice(summary: Pick<DaySummary, 'isFinalDay'>): boolean {
  return summary.isFinalDay;
}

/**
 * The single `brand` action (N2): "Ver partida" to the Match detail, or "Descubrir tema" in quick
 * mode (H23) while a next session remains.
 */
export type SummaryAction = { label: 'Ver partida'; target: 'match' } | { label: 'Descubrir tema'; target: 'topic' };

export function getSummaryAction(mode: MatchMode, isFinalDay = false): SummaryAction {
  // Quick mode after the last session: no next topic, so back to the Match detail, where the
  // match end opens once everyone finished (H19; provisional, the map does not cover it).
  return mode === 'quick' && !isFinalDay
    ? { label: 'Descubrir tema', target: 'topic' }
    : { label: 'Ver partida', target: 'match' };
}
