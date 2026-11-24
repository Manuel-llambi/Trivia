/**
 * Pure logic of a question (H11): timer display, progress steps, stake preview, copy and the
 * answer state of the screen. Nothing here moves Pulsos or decides an outcome: the server
 * owns the clock, the validation and the verdict; the timer only mirrors its deadline.
 */
import { formatPulsos, type StakeSelection } from '../topic-stakes/topic-stakes';

import type { QuestionVerdict } from './question-source';

// ---------------------------------------------------------------------------
// Timer
// ---------------------------------------------------------------------------

/** 5 s or less: coral bar and `danger-text` figure (DS ProgressBar). */
export const URGENT_SECONDS = 5;

/** Time left until the server deadline, never below 0. */
export function remainingMs(deadline: number, now: number): number {
  return Math.max(0, deadline - now);
}

/** Whole seconds shown: rounded up, so 0 appears only when the time is really over. */
export function displaySeconds(ms: number): number {
  return Math.ceil(Math.max(0, ms) / 1000);
}

/** "0:09", "0:20" (reference `Pregunta/Elegida.png`). */
export function formatTimer(seconds: number): string {
  const safe = Math.max(0, seconds);
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
}

export function isUrgent(seconds: number): boolean {
  return seconds <= URGENT_SECONDS;
}

/**
 * Fill of the timer bar: time left over visible time. `stepped` (reduced motion) moves it
 * once per second instead of continuously. 0 leaves only the track.
 */
export function timerFraction(ms: number, visibleMs: number, stepped: boolean): number {
  if (visibleMs <= 0) return 0;
  const shown = stepped ? displaySeconds(ms) * 1000 : ms;
  return Math.min(1, Math.max(0, shown / visibleMs));
}

/** Screen reader announcement, only at 10, 5 and 0 seconds (DS ProgressBar). */
export function timerAnnouncement(seconds: number): string | null {
  if (seconds === 10 || seconds === 5) return `Quedan ${seconds} segundos`;
  if (seconds === 0) return 'Se terminó el tiempo';
  return null;
}

/** Accessible name of the timer: "Tiempo restante: 9 segundos". */
export function formatTimerLabel(seconds: number): string {
  return `Tiempo restante: ${seconds === 1 ? '1 segundo' : `${seconds} segundos`}`;
}

// ---------------------------------------------------------------------------
// Header
// ---------------------------------------------------------------------------

/** answered (`forest`), current (`brand`), pending (`surface-2`). */
export type StepState = 'done' | 'current' | 'pending';

/** One step per question; nobody sees a question twice, so the earlier ones are answered. */
export function buildSteps(number: number, total: number): StepState[] {
  return Array.from({ length: total }, (_, index) =>
    index + 1 < number ? 'done' : index + 1 === number ? 'current' : 'pending',
  );
}

/** "Pregunta 3 de 7" (shown uppercase by `label`). */
export function formatQuestionChip(number: number, total: number): string {
  return `Pregunta ${number} de ${total}`;
}

/** Accessible name of the steps: "2 de 7 respondidas". */
export function formatStepsLabel(number: number, total: number): string {
  return `${Math.max(0, number - 1)} de ${total} respondidas`;
}

// ---------------------------------------------------------------------------
// Options
// ---------------------------------------------------------------------------

/** A, B, C, D by the position the server gave. */
export function optionLetter(index: number): string {
  return String.fromCharCode(65 + index);
}

/** "B, Amazonas, elegida". */
export function formatOptionLabel(letter: string, text: string, selected: boolean): string {
  return selected ? `${letter}, ${text}, elegida` : `${letter}, ${text}`;
}

// ---------------------------------------------------------------------------
// Stake preview (mirror of `settleQuestion` in `packages/rules`)
// ---------------------------------------------------------------------------
// `settleQuestion` (src/question.ts): correct pays double the stake (net +stake), wrong loses
// the stake, expired or a 0 stake moves nothing. Metro/Jest do not import the package yet, so
// this display copy must stay in line with it. Preview only: the server settles.

export type QuestionPreview = { ifCorrect: number; ifWrong: number };

export function questionPreview(stake: number): QuestionPreview {
  const safe = Math.max(0, stake);
  return { ifCorrect: safe, ifWrong: -safe };
}

/** One "Si acertás" / "Si errás" figure: big number plus unit. */
export type OutcomeFigure = { figure: string; unit: string; tone: 'gain' | 'loss' | 'neutral' };

/** "+5 pulsos", "-1 pulso"; 0 is "0 pulsos", neutral, no sign and no color (R3). */
export function formatOutcome(amount: number): OutcomeFigure {
  const unit = Math.abs(amount) === 1 ? 'pulso' : 'pulsos';
  if (amount > 0) return { figure: `+${amount}`, unit, tone: 'gain' };
  if (amount < 0) return { figure: `-${-amount}`, unit, tone: 'loss' };
  return { figure: '0', unit, tone: 'neutral' };
}

/** Live announcement on each amount change. */
export function formatStakeAnnouncement(stake: number): string {
  if (stake <= 0) return 'Si acertás o si errás, 0 pulsos.';
  return `Si acertás, más ${formatPulsos(stake)}. Si errás, menos ${formatPulsos(stake)}.`;
}

/** A kept selection bounded by a new available amount (the server rejected the stake). */
export function clampStake(selection: StakeSelection, available: number): StakeSelection {
  if (selection.amount <= available) return selection;
  const amount = Math.max(0, available);
  return amount > 0 ? { amount, custom: true } : { amount: 0, custom: false };
}

// ---------------------------------------------------------------------------
// Answer state
// ---------------------------------------------------------------------------

/**
 * - `choosing`: the timer runs; option and amount can change.
 * - `sending`: "Responder" was tapped; waiting for the verdict.
 * - `waiting`: the visible time is over without an answer; waiting for the server verdict.
 * - `error`: the request (answer or verdict) failed after the silent retries (R1).
 * - `resolved`: the verdict arrived (shown by H12, H13 and H14).
 *   An expired verdict freezes the timer at 0 (see `resolve`).
 * - `closed`: the window closed during the session (R6).
 */
export type AnswerPhase = 'choosing' | 'sending' | 'waiting' | 'error' | 'resolved' | 'closed';

export type AnswerState = {
  phase: AnswerPhase;
  optionId: string | null;
  /** Starts at 0 on every question. */
  stake: StakeSelection;
  /** Pulsos available for this question (from the server). */
  available: number;
  /** Time shown once the timer stops (at the tap, or 0); null while it runs. */
  frozenMs: number | null;
  /** What `error` retries: the answer or the verdict after 0. */
  pending: 'answer' | 'verdict' | null;
  verdict: QuestionVerdict | null;
};

export function initialAnswerState(available: number): AnswerState {
  return {
    phase: 'choosing',
    optionId: null,
    stake: { amount: 0, custom: false },
    available,
    frozenMs: null,
    pending: null,
    verdict: null,
  };
}

/** Tapping another option moves the choice; there is no deselection. */
export function chooseOption(state: AnswerState, optionId: string): AnswerState {
  return state.phase === 'choosing' ? { ...state, optionId } : state;
}

export function chooseStake(state: AnswerState, selection: StakeSelection): AnswerState {
  return state.phase === 'choosing' ? { ...state, stake: clampStake(selection, state.available) } : state;
}

/** "Responder" needs an option and some time left; the app never answers after 0. */
export function canSubmit(state: AnswerState, msLeft: number): boolean {
  return state.phase === 'choosing' && state.optionId !== null && msLeft > 0;
}

/** The tap freezes the timer at the time left (H12 shows it frozen). */
export function startSending(state: AnswerState, msLeft: number): AnswerState {
  return { ...state, phase: 'sending', frozenMs: msLeft, pending: 'answer' };
}

/**
 * The visible time reached 0. Without an answer the screen waits for the server verdict
 * (expired). An answer already sent keeps its frozen time: the server decides with its 22 s.
 */
export function expire(state: AnswerState): AnswerState {
  if (state.phase !== 'choosing') return state;
  return { ...state, phase: 'waiting', frozenMs: 0, pending: 'verdict' };
}

/** Retrying the verdict after an error. */
export function startWaiting(state: AnswerState): AnswerState {
  return { ...state, phase: 'waiting', pending: 'verdict' };
}

export function fail(state: AnswerState): AnswerState {
  return state.phase === 'sending' || state.phase === 'waiting' ? { ...state, phase: 'error' } : state;
}

/**
 * The verdict arrived. An expired verdict (H14) leaves the timer at 0, also when an answer was
 * sent in time on screen but reached the server after 22 s: for the server nothing arrived.
 */
export function resolve(state: AnswerState, verdict: QuestionVerdict): AnswerState {
  return {
    ...state,
    phase: 'resolved',
    pending: null,
    verdict,
    available: verdict.availablePulsos,
    frozenMs: verdict.outcome === 'expired' ? 0 : state.frozenMs,
  };
}

/**
 * The server rejected the stake and sent the real available amount: the amount is bounded to
 * it and the error block offers to send again (same block as a network failure, like H10).
 */
export function rejectStake(state: AnswerState, available: number): AnswerState {
  return { ...state, phase: 'error', available, stake: clampStake(state.stake, available) };
}

export function closeSession(state: AnswerState): AnswerState {
  return { ...state, phase: 'closed', pending: null };
}

/** Option and amount can change only while choosing. */
export function isAnswerLocked(state: AnswerState): boolean {
  return state.phase !== 'choosing';
}

/** The `brand` button of the foot. */
export type FooterAction = { kind: 'answer'; disabled: boolean; busy: boolean } | { kind: 'next' } | null;

/** At 0 the screen moves to `waiting`, so "Responder" is disabled from then on. */
export function getFooterAction(state: AnswerState): FooterAction {
  switch (state.phase) {
    case 'resolved':
      return { kind: 'next' };
    case 'closed':
      // After the window closed the only way is back (R6).
      return null;
    default:
      return {
        kind: 'answer',
        disabled: state.phase !== 'choosing' || state.optionId === null,
        busy: state.phase === 'sending',
      };
  }
}

export const CONNECTION_ERROR_MESSAGE = 'No pudimos conectarnos. Revisá tu conexión y probá de nuevo.';
export const SESSION_CLOSED_MESSAGE = 'La sesión cerró. Las preguntas que faltaban cuentan como error, sin pulsos.';
export const LEAVE_SESSION_TITLE = '¿Salir de la sesión?';
export const LEAVE_SESSION_MESSAGE =
  'Podés volver mientras la sesión siga abierta. El tiempo de esta pregunta sigue corriendo.';
