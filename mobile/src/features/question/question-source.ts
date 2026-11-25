/**
 * Port for the questions of a session (H11). The server owns everything that matters: it
 * shuffles the options, runs the timer from the moment it delivers a question (20 s visible,
 * answers accepted up to 22 s), validates the stake against the available Pulsos, resolves the
 * answer and writes the movement to the Pulsos ledger. The correct option is never part of a
 * question payload: it only arrives in the verdict, after answering.
 */
import type { ExpulsionNotice } from '../expulsion/expulsion-source';

/** One option as the server sends it, already in its shuffled place. No correctness flag. */
export type QuestionOption = { id: string; text: string };

export type QuestionPayload = {
  questionId: string;
  /** 1-based position in the session ("Pregunta 3 de 7"). */
  number: number;
  /** Questions in the session (configuration; 7 in the MVP). */
  total: number;
  topicName: string;
  prompt: string;
  /** Four options in the order the server shuffled them; letters A to D follow this order. */
  options: readonly QuestionOption[];
  /** Visible time of every question (configuration; 20 s in the MVP). */
  visibleMs: number;
  /**
   * Time left on the server clock when this payload was sent. A question delivered earlier
   * (the player comes back) arrives with less time; 0 means its visible time is over.
   */
  remainingMs: number;
  /** Bag minus what is reserved on today's topic: the maximum of a question stake. */
  availablePulsos: number;
  /** Quick amount pills (configuration; 0, 1, 5 and 10 in the MVP). */
  stakePresets: readonly number[];
};

/**
 * What the server has for this session now.
 * - `question`: the question to show (new, or the one still on screen).
 * - `session-closed`: the day's window closed; the missing questions count as wrong with no
 *   Pulsos (R6).
 * - `answered`: the question on screen was already answered (the app was closed or lost the
 *   connection after answering); the app shows the verdict the server recorded (H12) and
 *   never sends it again.
 * - `session-complete`: every question was answered.
 * - `expelled` (H18): a question emptied the total bag, so the session is over for the player
 *   (no more questions and no Day summary, N3). `notice` carries the sheet while it is unseen;
 *   null once it was seen.
 */
export type CurrentQuestionResult =
  | { status: 'question'; question: QuestionPayload }
  | { status: 'answered'; question: QuestionPayload; verdict: QuestionVerdict }
  | { status: 'session-closed' }
  | { status: 'session-complete' }
  | { status: 'expelled'; notice: ExpulsionNotice | null };

export type SubmitAnswerRequest = {
  sessionId: string;
  questionId: string;
  optionId: string;
  /** Whole Pulsos; 0 is a valid stake. */
  stake: number;
  /** Idempotency key: a retry or a double tap gets the first verdict, never a second answer. */
  requestId: string;
};

/** Outcome decided by the server. `expired`: no answer within 22 s, wrong with 0 Pulsos. */
export type QuestionOutcome = 'correct' | 'wrong' | 'expired';

/** Resolution of one question. Shown by H12, H13 and H14. */
export type QuestionVerdict = {
  questionId: string;
  outcome: QuestionOutcome;
  /** Revealed only here, after answering. */
  correctOptionId: string;
  /** The option the server recorded; null when nothing arrived in time (expired). */
  chosenOptionId: string | null;
  /** Visible time left when the server received the answer (0 when expired): the frozen timer. */
  answeredRemainingMs: number;
  explanation: string;
  /** Movement written to the Pulsos ledger (+5, -5 or 0). */
  movement: number;
  /** Available Pulsos after the movement. */
  availablePulsos: number;
  /** True after the last question of the session. */
  sessionComplete: boolean;
  /**
   * True when this movement left the total bag (available plus reserved on the topic) at 0:
   * the player is out of the match and sees no more questions (H18). Decided by the server; 0
   * available with Pulsos still reserved is never an expulsion.
   */
  expelled: boolean;
};

/**
 * Answer to `submitAnswer` or `getVerdict`. A network failure rejects the promise (the app
 * retries).
 * - `resolved`: the verdict.
 * - `stake-rejected`: the stake is above the available Pulsos; nothing was recorded. Carries
 *   the real available amount.
 * - `session-closed`: the window closed (R6).
 */
export type AnswerResult =
  | { status: 'resolved'; verdict: QuestionVerdict }
  | { status: 'stake-rejected'; availablePulsos: number }
  | { status: 'session-closed' };

export interface QuestionSource {
  /**
   * The question to show now. While the last verdict is on screen the server keeps answering
   * it (`answered`); `afterQuestionId` ("Siguiente pregunta") tells it the player moved on, so
   * it delivers the next question and starts its clock. Idempotent: the same id twice never
   * skips a question.
   */
  getCurrentQuestion(sessionId: string, afterQuestionId?: string): Promise<CurrentQuestionResult>;
  /** "Responder": sends the chosen option and stake. */
  submitAnswer(request: SubmitAnswerRequest): Promise<AnswerResult>;
  /**
   * Asked when the visible time reaches 0 without an answer. The server answers once its
   * accepted window (22 s) is over, with the `expired` verdict (or the verdict of an answer
   * that reached it in time).
   */
  getVerdict(sessionId: string, questionId: string): Promise<AnswerResult>;
}
