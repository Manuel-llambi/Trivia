import { describe, expect, it } from '@jest/globals';

import { createMockQuestionSource } from '../mock-question-source';
import {
  buildSteps,
  canSubmit,
  chooseOption,
  chooseStake,
  clampStake,
  closeSession,
  displaySeconds,
  expire,
  fail,
  formatOptionLabel,
  formatOutcome,
  formatQuestionChip,
  formatStakeAnnouncement,
  formatStepsLabel,
  formatTimer,
  formatTimerLabel,
  getFooterAction,
  initialAnswerState,
  isAnswerLocked,
  isUrgent,
  optionLetter,
  questionPreview,
  rejectStake,
  remainingMs,
  resolve,
  startSending,
  startWaiting,
  timerAnnouncement,
  timerFraction,
} from '../question';
import type { QuestionVerdict } from '../question-source';

const VERDICT: QuestionVerdict = {
  questionId: 'q1',
  outcome: 'correct',
  correctOptionId: 'b',
  chosenOptionId: 'b',
  answeredRemainingMs: 9_000,
  explanation: 'x',
  movement: 5,
  availablePulsos: 62,
  sessionComplete: false,
  expelled: false,
};

describe('timer', () => {
  it('counts down to the server deadline and never below 0', () => {
    expect(remainingMs(10_000, 1_000)).toBe(9_000);
    expect(remainingMs(10_000, 12_000)).toBe(0);
  });

  it('rounds seconds up so 0 shows only when the time is over', () => {
    expect(displaySeconds(20_000)).toBe(20);
    expect(displaySeconds(8_001)).toBe(9);
    expect(displaySeconds(1)).toBe(1);
    expect(displaySeconds(0)).toBe(0);
  });

  it('formats m:ss like the reference', () => {
    expect(formatTimer(9)).toBe('0:09');
    expect(formatTimer(20)).toBe('0:20');
    expect(formatTimer(0)).toBe('0:00');
  });

  it('turns urgent at 5 seconds or less, 0 included', () => {
    expect(isUrgent(6)).toBe(false);
    expect(isUrgent(5)).toBe(true);
    expect(isUrgent(0)).toBe(true);
  });

  it('fills the bar with the time left over 20 s, in whole seconds with reduced motion', () => {
    expect(timerFraction(9_000, 20_000, false)).toBeCloseTo(0.45);
    expect(timerFraction(8_500, 20_000, false)).toBeCloseTo(0.425);
    expect(timerFraction(8_500, 20_000, true)).toBeCloseTo(0.45);
    expect(timerFraction(0, 20_000, false)).toBe(0);
    expect(timerFraction(25_000, 20_000, false)).toBe(1);
  });

  it('announces only at 10, 5 and 0 seconds', () => {
    expect(timerAnnouncement(10)).toBe('Quedan 10 segundos');
    expect(timerAnnouncement(5)).toBe('Quedan 5 segundos');
    expect(timerAnnouncement(0)).toBe('Se terminó el tiempo');
    expect(timerAnnouncement(9)).toBeNull();
    expect(formatTimerLabel(1)).toBe('Tiempo restante: 1 segundo');
  });
});

describe('header', () => {
  it('marks answered, current and pending steps', () => {
    expect(buildSteps(3, 7)).toEqual(['done', 'done', 'current', 'pending', 'pending', 'pending', 'pending']);
    expect(buildSteps(1, 7)[0]).toBe('current');
  });

  it('words the chip and the steps', () => {
    expect(formatQuestionChip(3, 7)).toBe('Pregunta 3 de 7');
    expect(formatStepsLabel(3, 7)).toBe('2 de 7 respondidas');
  });

  it('letters the options by server order', () => {
    expect([0, 1, 2, 3].map(optionLetter)).toEqual(['A', 'B', 'C', 'D']);
    expect(formatOptionLabel('B', 'Amazonas', true)).toBe('B, Amazonas, elegida');
  });
});

describe('stake preview', () => {
  it('mirrors settleQuestion: correct wins the stake, wrong loses it', () => {
    expect(questionPreview(5)).toEqual({ ifCorrect: 5, ifWrong: -5 });
  });

  it('formats both cells with sign and color, 0 neutral and without sign', () => {
    expect(formatOutcome(5)).toEqual({ figure: '+5', unit: 'pulsos', tone: 'gain' });
    expect(formatOutcome(-5)).toEqual({ figure: '-5', unit: 'pulsos', tone: 'loss' });
    expect(formatOutcome(-1)).toEqual({ figure: '-1', unit: 'pulso', tone: 'loss' });
    expect(formatOutcome(0)).toEqual({ figure: '0', unit: 'pulsos', tone: 'neutral' });
    expect(formatOutcome(-0).figure).toBe('0');
  });

  it('announces each amount change', () => {
    expect(formatStakeAnnouncement(5)).toBe('Si acertás, más 5 pulsos. Si errás, menos 5 pulsos.');
    expect(formatStakeAnnouncement(0)).toBe('Si acertás o si errás, 0 pulsos.');
  });

  it('bounds a selection to a smaller available amount without going negative', () => {
    expect(clampStake({ amount: 10, custom: false }, 7)).toEqual({ amount: 7, custom: true });
    expect(clampStake({ amount: 5, custom: false }, 0)).toEqual({ amount: 0, custom: false });
    expect(clampStake({ amount: 5, custom: false }, 7)).toEqual({ amount: 5, custom: false });
  });
});

describe('answer state', () => {
  it('starts every question with no option and 0', () => {
    const state = initialAnswerState(57);
    expect(state.optionId).toBeNull();
    expect(state.stake).toEqual({ amount: 0, custom: false });
    expect(getFooterAction(state)).toEqual({ kind: 'answer', disabled: true, busy: false });
  });

  it('enables "Responder" once an option is chosen and moves the choice', () => {
    let state = chooseOption(initialAnswerState(57), 'a');
    state = chooseOption(state, 'b');
    expect(state.optionId).toBe('b');
    expect(getFooterAction(state)).toEqual({ kind: 'answer', disabled: false, busy: false });
  });

  it('keeps "Responder" disabled with an amount but no option', () => {
    const state = chooseStake(initialAnswerState(57), { amount: 5, custom: false });
    expect(canSubmit(state, 10_000)).toBe(false);
  });

  it('never submits at 0', () => {
    const state = chooseOption(initialAnswerState(57), 'a');
    expect(canSubmit(state, 0)).toBe(false);
    expect(canSubmit(state, 1)).toBe(true);
  });

  it('bounds the amount to what is available', () => {
    const state = chooseStake(initialAnswerState(3), { amount: 10, custom: false });
    expect(state.stake.amount).toBe(3);
  });

  it('freezes the timer at the tap, locks and marks the button busy while sending', () => {
    const state = startSending(chooseOption(initialAnswerState(57), 'a'), 9_000);
    expect(state.frozenMs).toBe(9_000);
    expect(isAnswerLocked(state)).toBe(true);
    expect(getFooterAction(state)).toEqual({ kind: 'answer', disabled: true, busy: true });
    expect(chooseOption(state, 'b').optionId).toBe('a');
    expect(chooseStake(state, { amount: 5, custom: false }).stake.amount).toBe(0);
  });

  it('waits for the verdict at 0 without an answer, with an empty timer', () => {
    const state = expire(chooseStake(initialAnswerState(57), { amount: 5, custom: false }));
    expect(state.phase).toBe('waiting');
    expect(state.frozenMs).toBe(0);
    expect(state.pending).toBe('verdict');
    expect(getFooterAction(state)).toEqual({ kind: 'answer', disabled: true, busy: false });
  });

  it('does not expire an answer already sent: the server decides with its 22 s', () => {
    const sending = startSending(chooseOption(initialAnswerState(57), 'a'), 1_000);
    expect(expire(sending)).toBe(sending);
  });

  it('shows the error after the retries and can retry the verdict', () => {
    const failed = fail(expire(initialAnswerState(57)));
    expect(failed.phase).toBe('error');
    expect(startWaiting(failed).phase).toBe('waiting');
  });

  it('resolves with the verdict and offers the next question', () => {
    const state = resolve(startSending(chooseOption(initialAnswerState(57), 'b'), 9_000), VERDICT);
    expect(state.verdict).toBe(VERDICT);
    expect(state.available).toBe(62);
    expect(getFooterAction(state)).toEqual({ kind: 'next' });
  });

  it('bounds the amount when the server rejects it', () => {
    const sending = startSending(chooseStake(chooseOption(initialAnswerState(57), 'a'), { amount: 10, custom: false }), 5_000);
    const state = rejectStake(sending, 4);
    expect(state.phase).toBe('error');
    expect(state.stake).toEqual({ amount: 4, custom: true });
  });

  it('removes the main button once the window closed', () => {
    expect(getFooterAction(closeSession(initialAnswerState(57)))).toBeNull();
  });
});

describe('mock question source', () => {
  it('never sends the correct option with the question', async () => {
    const source = createMockQuestionSource({ scenario: 'reference', delayMs: 0 });
    const result = await source.getCurrentQuestion('s1');
    expect(result.status).toBe('question');
    if (result.status !== 'question') return;
    expect(result.question.number).toBe(3);
    expect(result.question.options).toHaveLength(4);
    expect(JSON.stringify(result.question)).not.toMatch(/correct|explanation/i);
  });

  it('accepts an answer up to 22 s, resolves it once per request and moves to the next', async () => {
    let clock = 1_000;
    const source = createMockQuestionSource({ scenario: 'reference', delayMs: 0, answerDelayMs: 0, now: () => clock });
    const first = await source.getCurrentQuestion('s1');
    if (first.status !== 'question') throw new Error('no question');
    clock += 21_000;
    const request = { sessionId: 's1', questionId: first.question.questionId, optionId: 'q3-b', stake: 5, requestId: 'r1' };
    const answered = await source.submitAnswer(request);
    expect(answered).toMatchObject({ status: 'resolved', verdict: { outcome: 'correct', movement: 5, availablePulsos: 62 } });
    expect(await source.submitAnswer(request)).toEqual(answered);
    const next = await source.getCurrentQuestion('s1', first.question.questionId);
    expect(next.status === 'question' && next.question.number).toBe(4);
  });

  it('counts an answer arriving after 22 s as expired, without losing the stake', async () => {
    let clock = 0;
    const source = createMockQuestionSource({ delayMs: 0, answerDelayMs: 0, now: () => clock });
    const first = await source.getCurrentQuestion('s1');
    if (first.status !== 'question') throw new Error('no question');
    clock = 22_001;
    const result = await source.submitAnswer({
      sessionId: 's1',
      questionId: first.question.questionId,
      optionId: 'q1-a',
      stake: 10,
      requestId: 'late',
    });
    expect(result).toMatchObject({ status: 'resolved', verdict: { outcome: 'expired', movement: 0, availablePulsos: 57 } });
  });

  it('answers the verdict at 0 as expired and rejects a stake above the available Pulsos', async () => {
    let clock = 0;
    const source = createMockQuestionSource({ scenario: 'low-bag', delayMs: 0, answerDelayMs: 0, now: () => clock });
    const first = await source.getCurrentQuestion('s1');
    if (first.status !== 'question') throw new Error('no question');
    expect(first.question.availablePulsos).toBe(7);
    const rejected = await source.submitAnswer({
      sessionId: 's1',
      questionId: first.question.questionId,
      optionId: 'q1-c',
      stake: 10,
      requestId: 'big',
    });
    expect(rejected).toEqual({ status: 'stake-rejected', availablePulsos: 7 });
    clock = 22_000;
    const verdict = await source.getVerdict('s1', first.question.questionId);
    expect(verdict).toMatchObject({ status: 'resolved', verdict: { outcome: 'expired', movement: 0 } });
  });

  it('resumes a question with the time the server has left', async () => {
    const source = createMockQuestionSource({ scenario: 'resume', delayMs: 0, now: () => 100_000 });
    const result = await source.getCurrentQuestion('s1');
    expect(result.status === 'question' && result.question.remainingMs).toBe(6_000);
  });

  it('reports a closed window', async () => {
    const source = createMockQuestionSource({ scenario: 'closed', delayMs: 0 });
    expect(await source.getCurrentQuestion('s1')).toEqual({ status: 'session-closed' });
  });
});
