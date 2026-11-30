/**
 * Pure text helpers for the "Historial" tab (H5). They only build copy from server values:
 * none of them computes nets, correct answers or the "ganar la sesión" state.
 */
import { formatPulsos, type NetTone } from '@/features/home/match-card-format';

import type { HistoryDay } from './match-history-source';

/** Day net as shown in the row: "+12" (gain), "-8" (loss), "0" (muted, no sign). */
export function formatDayNet(net: number): { text: string; tone: NetTone } {
  if (net > 0) return { text: `+${net}`, tone: 'gain' };
  if (net < 0) return { text: `-${Math.abs(net)}`, tone: 'loss' };
  return { text: '0', tone: 'muted' };
}

/** "5 de 7 aciertos" ("aciertos" agrees with the total, so it stays plural with 1). */
export function formatDayCorrectAnswers(correctAnswers: number, questionCount: number): string {
  return `${correctAnswers} de ${questionCount} aciertos`;
}

/**
 * Left label of a row:
 * - played: "Día 2 · Historia · 5 de 7 aciertos";
 * - not played: "Día 2 · No jugaste";
 * - out: "Día 3 · Te quedaste sin pulsos".
 */
export function formatHistoryLabel(entry: HistoryDay): string {
  const day = `Día ${entry.day}`;
  switch (entry.kind) {
    case 'played':
      return [day, entry.topic, formatDayCorrectAnswers(entry.correctAnswers, entry.questionCount)].join(' · ');
    case 'not-played':
      return `${day} · No jugaste`;
    case 'out':
      return `${day} · Te quedaste sin pulsos`;
  }
}

/** Second line while "ganar la sesión" is unresolved (same "Pendiente" as H17). */
export const SESSION_WIN_PENDING_TEXT = 'Ganar la sesión · Pendiente';

/** Net in words for screen readers: "más 12 pulsos", "menos 1 pulso", "0 pulsos". */
function netWords(net: number): string {
  if (net > 0) return `más ${formatPulsos(net)}`;
  if (net < 0) return `menos ${formatPulsos(Math.abs(net))}`;
  return formatPulsos(0);
}

/**
 * Accessible label of a whole row, read as one element and without relying on color,
 * e.g. "Día 2, Historia, 5 de 7 aciertos, más 12 pulsos".
 */
export function buildHistoryRowA11yLabel(entry: HistoryDay): string {
  const day = `Día ${entry.day}`;
  switch (entry.kind) {
    case 'played': {
      const parts = [
        day,
        entry.topic,
        formatDayCorrectAnswers(entry.correctAnswers, entry.questionCount),
        netWords(entry.net),
      ];
      if (entry.sessionWinPending) parts.push('ganar la sesión pendiente');
      return parts.join(', ');
    }
    case 'not-played':
      return `${day}, no jugaste`;
    case 'out':
      return `${day}, te quedaste sin pulsos`;
  }
}
