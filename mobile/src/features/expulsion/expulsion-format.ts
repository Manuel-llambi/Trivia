/**
 * Pure copy helpers for the expulsion sheet (H18). They only build text from server values:
 * none of them decides the expulsion, the position or the reflection figures.
 *
 * Provisional copy (MVP: "Textos de la reflexión tras la expulsión" is still a pending
 * decision). Quoted by the MVP: "Te quedaste sin pulsos en esta partida" and "Tus 3 preguntas
 * de mayor riesgo sumaron el 80% de tu bolsa". Derived from the MVP by the H18 map: the three
 * "qué sigue" lines and "Ver ranking". Chosen here: the title "Fuera de la partida" (the DS
 * card chip) and "Quedaste 4º." (the DS card position) after the "qué pasó" sentence.
 */
import { formatOrdinal } from '@/features/home/match-card-format';

import type { ExpulsionNotice, ExpulsionReflection } from './expulsion-source';

export const EXPULSION_TITLE = 'Fuera de la partida';
export const EXPULSION_WHAT_HAPPENED = 'Te quedaste sin pulsos en esta partida.';
export const EXPULSION_WHAT_NEXT = [
  'Seguís viendo el ranking.',
  'No jugás los días que faltan.',
  'Tus otras partidas siguen.',
] as const;
export const EXPULSION_ACTION = 'Ver ranking';

/** "Te quedaste sin pulsos en esta partida. Quedaste 4º." */
export function formatWhatHappened(finalPosition: number): string {
  return `${EXPULSION_WHAT_HAPPENED} Quedaste ${formatOrdinal(finalPosition)}.`;
}

/**
 * "Tus 3 preguntas de mayor riesgo sumaron el 80% de tu bolsa"; with one question, "Tu
 * pregunta de mayor riesgo sumó el 100% de tu bolsa". Null when the server sent no figures or
 * they are not usable (the block is left out rather than showing a wrong sentence).
 */
export function formatReflection(reflection: ExpulsionReflection | null): string | null {
  if (!reflection) return null;
  const { riskiestCount, bagSharePercent } = reflection;
  if (!Number.isInteger(riskiestCount) || riskiestCount < 1) return null;
  if (!Number.isFinite(bagSharePercent) || bagSharePercent < 0) return null;
  const percent = `${Math.round(bagSharePercent)}%`;
  return riskiestCount === 1
    ? `Tu pregunta de mayor riesgo sumó el ${percent} de tu bolsa.`
    : `Tus ${riskiestCount} preguntas de mayor riesgo sumaron el ${percent} de tu bolsa.`;
}

/** Everything the sheet says, in reading order (title, what happened, what next, reflection). */
export type ExpulsionSheetCopy = {
  title: string;
  whatHappened: string;
  whatNext: readonly string[];
  reflection: string | null;
  action: string;
};

export function buildExpulsionSheetCopy(notice: ExpulsionNotice): ExpulsionSheetCopy {
  return {
    title: EXPULSION_TITLE,
    whatHappened: formatWhatHappened(notice.finalPosition),
    whatNext: EXPULSION_WHAT_NEXT,
    reflection: formatReflection(notice.reflection),
    action: EXPULSION_ACTION,
  };
}
