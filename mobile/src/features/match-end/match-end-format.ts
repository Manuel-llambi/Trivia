import type { MatchEndAchievements, MatchEndPrize } from './match-end-source';

/**
 * Copy of the end-of-match screen (H19, H20). Pure formatting of server values: no Pulsos math.
 * Texts from `Fin de partida/Gana.png`, `animacion_fin_partida.html` and the H19 map.
 */

export const MATCH_END_CHIP = 'Partida terminada';
export const MATCH_END_CONTINUE = 'Continuar';
export const AURA_CAPTION = 'Aura';

/** "Quedaste 2º de 4 jugadores"; a shared place adds "(empate)" (provisional, N7 still open). */
export function formatMatchEndPosition(position: number, playerCount: number, shared: boolean): string {
  const players = playerCount === 1 ? 'jugador' : 'jugadores';
  return `Quedaste ${position}º de ${playerCount} ${players}${shared ? ' (empate)' : ''}`;
}

export type ProgressLines =
  /** "22 de 25 pulsos" (the count bigger) and "para tu 2ª aura" below. */
  | { kind: 'progress'; count: string; rest: string; caption: string }
  /** After an aura close (H21, N6): "Completaste tu 2ª aura" and "Seguís desde 4 de 25 pulsos". */
  | { kind: 'completed'; title: string; caption: string };

/**
 * Lines under the ring. While the sequence runs they follow the ring; once it settles after an
 * aura close they become the completion message, in the same place.
 */
export function formatProgressLines(
  aura: number,
  progress: number,
  pulsosPerAura: number,
  completed: boolean,
): ProgressLines {
  if (completed) {
    return {
      kind: 'completed',
      title: `Completaste tu ${aura}ª aura`,
      caption: `Seguís desde ${progress} de ${pulsosPerAura} pulsos`,
    };
  }
  return {
    kind: 'progress',
    count: String(progress),
    rest: `de ${pulsosPerAura} pulsos`,
    caption: `para tu ${aura + 1}ª aura`,
  };
}

export type ResultTone = 'gain' | 'loss' | 'neutral';

export type ResultBlock = {
  /** "Ganaste" / "Perdiste"; none for a net of 0. */
  label: string | null;
  value: string;
  tone: ResultTone;
};

/**
 * The result block. `shown` is the figure counted so far by the sequence; it starts at a neutral
 * "0" (never "+0" or "-0", PO 23/11/2026) and takes sign and color with the first step. A net of
 * 0 ends in "Sin cambios", without label, sign or color (provisional, no reference).
 */
export function formatResultBlock(net: number, shown: number, settled: boolean): ResultBlock {
  const label = net > 0 ? 'Ganaste' : net < 0 ? 'Perdiste' : null;
  if (net === 0 && settled) return { label: null, value: 'Sin cambios', tone: 'neutral' };
  if (shown === 0) return { label, value: '0', tone: 'neutral' };
  if (shown > 0) return { label, value: `+${shown}`, tone: 'gain' };
  return { label, value: `-${Math.abs(shown)}`, tone: 'loss' };
}

const pulsos = (n: number) => `${n} ${n === 1 ? 'pulso' : 'pulsos'}`;
const auras = (n: number) => `${n} ${n === 1 ? 'aura' : 'auras'}`;

/** Accessible name of the ring: "Tu aura: 1, 22 de 25 pulsos" (DS AuraRing). */
export function formatRingLabel(aura: number, progress: number, pulsosPerAura: number): string {
  return `Tu aura: ${aura}, ${progress} de ${pulsosPerAura} pulsos`;
}

/** Spoken label of the result block, with the figure in words. */
export function formatResultBlockLabel(net: number): string {
  if (net === 0) return 'Sin cambios en tus pulsos';
  return `${net > 0 ? 'Ganaste' : 'Perdiste'} ${pulsos(Math.abs(net))}`;
}

/** The prize as the announcement says it (H20, provisional wording, pending PO). */
const prizeWords = (prize: MatchEndPrize) =>
  `un premio${prize.splitAmong > 1 ? ' dividido' : ''} de ${pulsos(prize.amount)}`;

/**
 * The single announcement of the screen, at the end of the sequence (N6; H21 adds none):
 * "Ganaste 6 pulsos. Ahora tenés 1 aura y 22 de 25 pulsos." With a prize (H20, provisional):
 * "Ganaste 6 pulsos y un premio de 150 pulsos. Ahora tenés 7 auras y 22 de 25 pulsos."
 */
export function formatMatchEndAnnouncement(
  net: number,
  after: { aura: number; progress: number },
  pulsosPerAura: number,
  prize: MatchEndPrize | null = null,
): string {
  let result = formatResultBlockLabel(net);
  if (prize) {
    if (net > 0) result = `${result} y ${prizeWords(prize)}`;
    else if (net < 0) result = `${result} y ganaste ${prizeWords(prize)}`;
    else result = `Ganaste ${prizeWords(prize)}`;
  }
  return `${result}. Ahora tenés ${auras(after.aura)} y ${after.progress} de ${pulsosPerAura} pulsos.`;
}

/**
 * Who won, only when it was not this player (H20, provisional, pending PO): "Ganó Sofía",
 * "Ganaron Sofía y Martín", "Ganaron Sofía, Martín y Lucía". Null when this player won (the
 * subtitle already says "Quedaste 1º") or the server sent no names.
 */
export function formatWinners(winners: string[], isWinner: boolean): string | null {
  if (isWinner || winners.length === 0) return null;
  if (winners.length === 1) return `Ganó ${winners[0]}`;
  const names = `${winners.slice(0, -1).join(', ')} y ${winners[winners.length - 1]}`;
  return `Ganaron ${names}`;
}

export const PRIZE_CHIP = 'Premio';

export type PrizeBlock = {
  /** "+150 pulsos", in `brand-text`. */
  amount: string;
  /** "· Premio dividido entre 4" with a tie; null otherwise. */
  split: string | null;
  accessibilityLabel: string;
};

/** The prize block (format decided by the PO, 23/11/2026; values from the server). */
export function formatPrize(prize: MatchEndPrize): PrizeBlock {
  const amount = `+${pulsos(prize.amount)}`;
  const divided = prize.splitAmong > 1 ? `Premio dividido entre ${prize.splitAmong}` : null;
  return {
    amount,
    split: divided ? `· ${divided}` : null,
    accessibilityLabel: `${divided ?? 'Premio'}: más ${pulsos(prize.amount)}`,
  };
}

export const ACHIEVEMENTS_TITLE = 'Tus logros';

export type AchievementRow = {
  key: 'best-day' | 'biggest-risk' | 'correct-answers';
  label: string;
  /** Second line under the label ("Día 3"). */
  note: string | null;
  value: string;
  tone: ResultTone | 'plain';
  accessibilityLabel: string;
};

const signedPulsos = (n: number): { text: string; tone: ResultTone; spoken: string } => {
  if (n > 0) return { text: `+${pulsos(n)}`, tone: 'gain', spoken: `más ${pulsos(n)}` };
  if (n < 0) return { text: `-${pulsos(Math.abs(n))}`, tone: 'loss', spoken: `menos ${pulsos(Math.abs(n))}` };
  return { text: pulsos(0), tone: 'neutral', spoken: pulsos(0) };
};

/**
 * Rows of "Tus logros" (H20, provisional texts and definitions, pending PO): "Mejor día" (the
 * day with the highest net, signed; 0 neutral, never red), "Tu mayor riesgo" (never "apuesta")
 * and "Aciertos". A missing achievement leaves its row out.
 */
export function formatAchievementRows(achievements: MatchEndAchievements): AchievementRow[] {
  const rows: AchievementRow[] = [];
  const { bestDay, biggestRisk, correctAnswers } = achievements;
  if (bestDay) {
    const value = signedPulsos(bestDay.net);
    rows.push({
      key: 'best-day',
      label: 'Mejor día',
      note: `Día ${bestDay.day}`,
      value: value.text,
      tone: value.tone,
      accessibilityLabel: `Mejor día, día ${bestDay.day}, ${value.spoken}`,
    });
  }
  if (biggestRisk) {
    rows.push({
      key: 'biggest-risk',
      label: 'Tu mayor riesgo',
      note: null,
      value: pulsos(biggestRisk.amount),
      tone: 'plain',
      accessibilityLabel: `Tu mayor riesgo, ${pulsos(biggestRisk.amount)}`,
    });
  }
  if (correctAnswers) {
    const text = `${correctAnswers.correct} de ${correctAnswers.total}`;
    rows.push({
      key: 'correct-answers',
      label: 'Aciertos',
      note: null,
      value: text,
      tone: 'plain',
      accessibilityLabel: `Aciertos, ${text}`,
    });
  }
  return rows;
}
