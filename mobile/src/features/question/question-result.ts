/**
 * Pure logic of the result of a question (H12: correct answer, H13: wrong answer, H14: time
 * over). Everything shown here comes from the server verdict: the outcome, the correct option,
 * the option the server recorded, the explanation and the movement already written to the
 * Pulsos ledger. Nothing is computed from the stake.
 */
import { formatPulsos } from '../topic-stakes/topic-stakes';

import { initialAnswerState, resolve, type AnswerState } from './question';
import type { QuestionVerdict } from './question-source';

/**
 * Look of each `AnswerCard` on screen. `correct`, `wrong` and `dim` only exist after the
 * verdict.
 */
export type OptionDisplay = 'rest' | 'selected' | 'correct' | 'wrong' | 'dim';

/** Verdict outcomes with a `ResultCard`: correct (H12), wrong (H13) and expired (H14). */
export type ShownOutcome = 'correct' | 'wrong' | 'expired';

/** Outcome whose result the screen shows, or null before the verdict. */
export function shownOutcome(answer: AnswerState): ShownOutcome | null {
  if (answer.phase !== 'resolved' || !answer.verdict) return null;
  return answer.verdict.outcome;
}

/** True when the screen shows the result card of the verdict (H12, H13 or H14). */
export function showsResult(answer: AnswerState): boolean {
  return shownOutcome(answer) !== null;
}

/**
 * After a shown verdict the correct option says "Correcta"; on a wrong answer the option the
 * server recorded says "Incorrecta"; the rest are dimmed. When time is over no option shows as
 * chosen (nothing reached the server), even if one was picked or sent late. Before the verdict
 * the H11 look stays.
 */
export function getOptionDisplay(answer: AnswerState, optionId: string): OptionDisplay {
  const outcome = shownOutcome(answer);
  if (outcome && answer.verdict) {
    if (optionId === answer.verdict.correctOptionId) return 'correct';
    if (outcome === 'wrong' && optionId === answer.verdict.chosenOptionId) return 'wrong';
    return 'dim';
  }
  return answer.optionId === optionId ? 'selected' : 'rest';
}

/** Word on the right of a settled card: "Correcta" or "Incorrecta" (DS: word and icon). */
export function resultMark(display: OptionDisplay): string | undefined {
  if (display === 'correct') return 'Correcta';
  if (display === 'wrong') return 'Incorrecta';
  return undefined;
}

/**
 * Accessible name of a settled option: "B, Amazonas, correcta", "A, Paraná, incorrecta" or
 * "C, Orinoco".
 */
export function formatResultOptionLabel(letter: string, text: string, display: OptionDisplay): string {
  if (display === 'correct') return `${letter}, ${text}, correcta`;
  if (display === 'wrong') return `${letter}, ${text}, incorrecta`;
  return `${letter}, ${text}`;
}

export type MovementTone = 'gain' | 'loss' | 'neutral';

/** Movement of the `ResultCard`: "+5 pulsos" (`brand-text`); 0 is "0 pulsos", neutral (R3). */
export type MovementDisplay = { text: string; tone: MovementTone; accessibilityLabel: string };

export function formatMovement(movement: number): MovementDisplay {
  if (movement > 0) {
    return { text: `+${formatPulsos(movement)}`, tone: 'gain', accessibilityLabel: `más ${formatPulsos(movement)}` };
  }
  if (movement < 0) {
    return { text: `-${formatPulsos(-movement)}`, tone: 'loss', accessibilityLabel: `menos ${formatPulsos(-movement)}` };
  }
  return { text: formatPulsos(0), tone: 'neutral', accessibilityLabel: formatPulsos(0) };
}

/** "Acertaste" also with an amount of 0 (R3, DS `ResultCard`). */
export const CORRECT_TITLE = 'Acertaste';
/** "No era esa" also with an amount of 0 (DS `ResultCard`, error state). No guilt. */
export const WRONG_TITLE = 'No era esa';
/** Time over (DS `ResultCard`, expired state). */
export const EXPIRED_TITLE = 'Se terminó el tiempo';
/** Line before the explanation when time is over: an error that costs nothing. No guilt. */
export const EXPIRED_NOTE = 'Cuenta como error, no perdiste pulsos.';

export function resultTitle(outcome: ShownOutcome): string {
  if (outcome === 'correct') return CORRECT_TITLE;
  return outcome === 'wrong' ? WRONG_TITLE : EXPIRED_TITLE;
}

/** Line shown between the movement and the explanation; only when time is over. */
export function resultNote(outcome: ShownOutcome): string | undefined {
  return outcome === 'expired' ? EXPIRED_NOTE : undefined;
}

/** The announcement names the correct option when the player did not get it (wrong or expired). */
export function namesCorrectOption(outcome: ShownOutcome): boolean {
  return outcome !== 'correct';
}

/**
 * Read once when the card appears: "Acertaste, más 5 pulsos. El Amazonas recorre…". On a
 * wrong answer it also names the correct option: "No era esa, menos 5 pulsos. La correcta era
 * B, Amazonas. El Amazonas recorre…". When time is over the note goes before it: "Se terminó
 * el tiempo, 0 pulsos. Cuenta como error, no perdiste pulsos. La correcta era B, Amazonas. …".
 */
export function formatResultAnnouncement(
  title: string,
  movement: MovementDisplay,
  explanation: string,
  correctOption?: { letter: string; text: string },
  note?: string,
): string {
  const noteText = note ? ` ${note}` : '';
  const correct = correctOption ? ` La correcta era ${correctOption.letter}, ${correctOption.text}.` : '';
  return `${title}, ${movement.accessibilityLabel}.${noteText}${correct} ${explanation}`;
}

/**
 * The question was already answered when the screen loaded it (connection dropped after
 * answering): rebuilds the settled state from the recorded verdict, with the option the server
 * recorded and the timer frozen where the server received the answer (0 when time was over).
 * Nothing is sent again.
 */
export function restoreAnswered(verdict: QuestionVerdict): AnswerState {
  return resolve(
    { ...initialAnswerState(verdict.availablePulsos), optionId: verdict.chosenOptionId, frozenMs: verdict.answeredRemainingMs },
    verdict,
  );
}

/** "Siguiente pregunta" (H11, also after the 7th, N2). */
export const NEXT_QUESTION_LABEL = 'Siguiente pregunta';
/**
 * After the result that emptied the total bag there is no next question (H18): the button
 * leads to the expulsion sheet. Provisional copy, no reference (the map leaves open whether
 * the sheet appears by itself or on tapping the button).
 */
export const EXPELLED_CONTINUE_LABEL = 'Continuar';

/** Label of the `brand` button under a result, from the server verdict. */
export function nextActionLabel(verdict: QuestionVerdict | null): string {
  return verdict?.expelled ? EXPELLED_CONTINUE_LABEL : NEXT_QUESTION_LABEL;
}
