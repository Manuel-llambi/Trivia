import { describe, expect, it } from '@jest/globals';

import { createMockQuestionSource } from '../mock-question-source';
import { chooseOption, initialAnswerState, resolve, startSending } from '../question';
import {
  formatMovement,
  formatResultAnnouncement,
  formatResultOptionLabel,
  getOptionDisplay,
  restoreAnswered,
  namesCorrectOption,
  nextActionLabel,
  resultMark,
  resultNote,
  resultTitle,
  shownOutcome,
  showsResult,
} from '../question-result';
import type { QuestionVerdict } from '../question-source';

const CORRECT: QuestionVerdict = {
  questionId: 'q3',
  outcome: 'correct',
  correctOptionId: 'q3-b',
  chosenOptionId: 'q3-b',
  answeredRemainingMs: 9_000,
  explanation: 'El Amazonas recorre unos 6.400 km.',
  movement: 5,
  availablePulsos: 62,
  sessionComplete: false,
  expelled: false,
};

const sent = startSending(chooseOption(initialAnswerState(57), 'q3-b'), 9_000);

describe('correct result', () => {
  it('marks the correct option and dims the other three', () => {
    const settled = resolve(sent, CORRECT);
    expect(shownOutcome(settled)).toBe('correct');
    expect(['q3-a', 'q3-b', 'q3-c', 'q3-d'].map((id) => getOptionDisplay(settled, id))).toEqual([
      'dim',
      'correct',
      'dim',
      'dim',
    ]);
  });

  it('keeps the H11 look before the verdict', () => {
    expect(showsResult(sent)).toBe(false);
    expect(getOptionDisplay(sent, 'q3-b')).toBe('selected');
    expect(getOptionDisplay(sent, 'q3-a')).toBe('rest');
  });

  it('keeps the timer frozen at the tap', () => {
    expect(resolve(sent, CORRECT).frozenMs).toBe(9_000);
  });

  it('names the options for screen readers', () => {
    expect(formatResultOptionLabel('B', 'Amazonas', 'correct')).toBe('B, Amazonas, correcta');
    expect(formatResultOptionLabel('A', 'Paraná', 'dim')).toBe('A, Paraná');
  });

  it('shows the ledger movement with sign, singular for 1 and 0 neutral without sign', () => {
    expect(formatMovement(5)).toEqual({ text: '+5 pulsos', tone: 'gain', accessibilityLabel: 'más 5 pulsos' });
    expect(formatMovement(1).text).toBe('+1 pulso');
    expect(formatMovement(0)).toEqual({ text: '0 pulsos', tone: 'neutral', accessibilityLabel: '0 pulsos' });
    expect(formatMovement(-5)).toMatchObject({ text: '-5 pulsos', tone: 'loss' });
  });

  it('announces title, movement and explanation', () => {
    expect(formatResultAnnouncement('Acertaste', formatMovement(5), 'El Amazonas recorre unos 6.400 km.')).toBe(
      'Acertaste, más 5 pulsos. El Amazonas recorre unos 6.400 km.',
    );
  });

  it('restores a recorded result without sending again', () => {
    const restored = restoreAnswered(CORRECT);
    expect(restored).toMatchObject({ phase: 'resolved', optionId: 'q3-b', frozenMs: 9_000, available: 62, pending: null });
    expect(getOptionDisplay(restored, 'q3-b')).toBe('correct');
  });
});

const WRONG: QuestionVerdict = {
  ...CORRECT,
  outcome: 'wrong',
  chosenOptionId: 'q3-a',
  movement: -5,
  availablePulsos: 52,
};

describe('wrong result', () => {
  const sentWrong = startSending(chooseOption(initialAnswerState(57), 'q3-a'), 9_000);

  it('marks the chosen option wrong, reveals the correct one and dims the other two', () => {
    const settled = resolve(sentWrong, WRONG);
    expect(shownOutcome(settled)).toBe('wrong');
    expect(showsResult(settled)).toBe(true);
    expect(['q3-a', 'q3-b', 'q3-c', 'q3-d'].map((id) => getOptionDisplay(settled, id))).toEqual([
      'wrong',
      'correct',
      'dim',
      'dim',
    ]);
  });

  it('follows the option the server recorded, not the local choice', () => {
    const settled = resolve(sentWrong, { ...WRONG, chosenOptionId: 'q3-c' });
    expect(getOptionDisplay(settled, 'q3-c')).toBe('wrong');
    expect(getOptionDisplay(settled, 'q3-a')).toBe('dim');
  });

  it('keeps the timer frozen at the tap, with the tone it had', () => {
    expect(resolve(sentWrong, WRONG).frozenMs).toBe(9_000);
    const urgent = startSending(chooseOption(initialAnswerState(57), 'q3-a'), 3_000);
    expect(resolve(urgent, { ...WRONG, answeredRemainingMs: 3_000 }).frozenMs).toBe(3_000);
  });

  it('says "No era esa", also with an amount of 0', () => {
    expect(resultTitle('wrong')).toBe('No era esa');
    expect(resultTitle('correct')).toBe('Acertaste');
  });

  it('shows the loss with sign, singular for 1, and 0 without sign or red', () => {
    expect(formatMovement(-5)).toEqual({ text: '-5 pulsos', tone: 'loss', accessibilityLabel: 'menos 5 pulsos' });
    expect(formatMovement(-1)).toEqual({ text: '-1 pulso', tone: 'loss', accessibilityLabel: 'menos 1 pulso' });
    expect(formatMovement(0)).toMatchObject({ text: '0 pulsos', tone: 'neutral' });
  });

  it('marks the cards with a word, not only color', () => {
    expect(resultMark('wrong')).toBe('Incorrecta');
    expect(resultMark('correct')).toBe('Correcta');
    expect(resultMark('dim')).toBeUndefined();
    expect(formatResultOptionLabel('A', 'Paraná', 'wrong')).toBe('A, Paraná, incorrecta');
  });

  it('announces title, loss, the correct option and the explanation once', () => {
    expect(
      formatResultAnnouncement('No era esa', formatMovement(-5), 'El Amazonas recorre unos 6.400 km.', {
        letter: 'B',
        text: 'Amazonas',
      }),
    ).toBe('No era esa, menos 5 pulsos. La correcta era B, Amazonas. El Amazonas recorre unos 6.400 km.');
  });

  it('restores a recorded wrong result without sending again', () => {
    const restored = restoreAnswered(WRONG);
    expect(restored).toMatchObject({ phase: 'resolved', optionId: 'q3-a', frozenMs: 9_000, available: 52 });
    expect(getOptionDisplay(restored, 'q3-a')).toBe('wrong');
    expect(getOptionDisplay(restored, 'q3-b')).toBe('correct');
  });
});

const EXPIRED: QuestionVerdict = {
  ...CORRECT,
  outcome: 'expired',
  chosenOptionId: null,
  answeredRemainingMs: 0,
  movement: 0,
  availablePulsos: 57,
};

describe('expired result', () => {
  // A picked option and amount that were never sent with "Responder".
  const waiting = {
    ...initialAnswerState(57),
    optionId: 'q3-a',
    stake: { amount: 5, custom: false },
    phase: 'waiting' as const,
    frozenMs: 0,
  };

  it('reveals the correct option, dims the other three and shows none as chosen', () => {
    const settled = resolve(waiting, EXPIRED);
    expect(shownOutcome(settled)).toBe('expired');
    expect(showsResult(settled)).toBe(true);
    expect(['q3-a', 'q3-b', 'q3-c', 'q3-d'].map((id) => getOptionDisplay(settled, id))).toEqual([
      'dim',
      'correct',
      'dim',
      'dim',
    ]);
  });

  it('leaves the timer at 0, also for an answer sent on screen that reached the server late', () => {
    expect(resolve(waiting, EXPIRED).frozenMs).toBe(0);
    const sentLate = startSending(chooseOption(initialAnswerState(57), 'q3-a'), 1_000);
    const settled = resolve(sentLate, EXPIRED);
    expect(settled.frozenMs).toBe(0);
    expect(getOptionDisplay(settled, 'q3-a')).toBe('dim');
  });

  it('keeps the available Pulsos the server sends (the picked amount never arrived)', () => {
    expect(resolve(waiting, EXPIRED).available).toBe(57);
  });

  it('says "Se terminó el tiempo" with "0 pulsos" in neutral and the no-guilt note', () => {
    expect(resultTitle('expired')).toBe('Se terminó el tiempo');
    expect(resultNote('expired')).toBe('Cuenta como error, no perdiste pulsos.');
    expect(resultNote('wrong')).toBeUndefined();
    expect(resultNote('correct')).toBeUndefined();
    expect(formatMovement(EXPIRED.movement)).toEqual({ text: '0 pulsos', tone: 'neutral', accessibilityLabel: '0 pulsos' });
  });

  it('names the correct option in the announcement when the player did not get it', () => {
    expect(namesCorrectOption('expired')).toBe(true);
    expect(namesCorrectOption('wrong')).toBe(true);
    expect(namesCorrectOption('correct')).toBe(false);
    expect(
      formatResultAnnouncement(
        'Se terminó el tiempo',
        formatMovement(0),
        'El Amazonas recorre unos 6.400 km.',
        { letter: 'B', text: 'Amazonas' },
        'Cuenta como error, no perdiste pulsos.',
      ),
    ).toBe(
      'Se terminó el tiempo, 0 pulsos. Cuenta como error, no perdiste pulsos. La correcta era B, Amazonas. El Amazonas recorre unos 6.400 km.',
    );
  });

  it('restores a recorded expired result at 0 without any chosen option', () => {
    const restored = restoreAnswered(EXPIRED);
    expect(restored).toMatchObject({ phase: 'resolved', optionId: null, frozenMs: 0, available: 57 });
    expect(getOptionDisplay(restored, 'q3-b')).toBe('correct');
    expect(getOptionDisplay(restored, 'q3-a')).toBe('dim');
  });
});

describe('mock question source, result', () => {
  it('reveals the correct option and the explanation only in the verdict, with the time of the answer', async () => {
    let clock = 0;
    const source = createMockQuestionSource({ scenario: 'reference', delayMs: 0, answerDelayMs: 0, now: () => clock });
    const first = await source.getCurrentQuestion('s1');
    if (first.status !== 'question') throw new Error('no question');
    expect(JSON.stringify(first.question)).not.toMatch(/correct|explanation/i);
    clock = 11_000;
    const result = await source.submitAnswer({
      sessionId: 's1',
      questionId: 'q3',
      optionId: 'q3-b',
      stake: 0,
      requestId: 'r0',
    });
    expect(result).toMatchObject({
      status: 'resolved',
      verdict: { outcome: 'correct', correctOptionId: 'q3-b', chosenOptionId: 'q3-b', answeredRemainingMs: 9_000, movement: 0 },
    });
  });

  it('shows the recorded result when coming back, and moves on only once', async () => {
    const source = createMockQuestionSource({ scenario: 'answered', delayMs: 0, now: () => 50_000 });
    const back = await source.getCurrentQuestion('s1');
    expect(back).toMatchObject({
      status: 'answered',
      question: { number: 3 },
      verdict: { outcome: 'correct', movement: 5, availablePulsos: 62, answeredRemainingMs: 9_000 },
    });
    expect((await source.getCurrentQuestion('s1')).status).toBe('answered');
    const next = await source.getCurrentQuestion('s1', 'q3');
    expect(next.status === 'question' && next.question.number).toBe(4);
    // A repeated "Siguiente pregunta" does not skip a question.
    const again = await source.getCurrentQuestion('s1', 'q3');
    expect(again.status === 'question' && again.question.number).toBe(4);
  });

  it('resolves a wrong answer with the loss of the stake, and reveals the correct option only then', async () => {
    let clock = 0;
    const source = createMockQuestionSource({ scenario: 'reference', delayMs: 0, answerDelayMs: 0, now: () => clock });
    await source.getCurrentQuestion('s1');
    clock = 11_000;
    const result = await source.submitAnswer({
      sessionId: 's1',
      questionId: 'q3',
      optionId: 'q3-a',
      stake: 5,
      requestId: 'r1',
    });
    expect(result).toMatchObject({
      status: 'resolved',
      verdict: { outcome: 'wrong', correctOptionId: 'q3-b', chosenOptionId: 'q3-a', movement: -5, availablePulsos: 52 },
    });
  });

  it('keeps playing with 0 available after losing everything available', async () => {
    const source = createMockQuestionSource({ scenario: 'low-bag', delayMs: 0, answerDelayMs: 0, now: () => 0 });
    const first = await source.getCurrentQuestion('s1');
    if (first.status !== 'question') throw new Error('no question');
    const result = await source.submitAnswer({
      sessionId: 's1',
      questionId: 'q1',
      optionId: 'q1-a',
      stake: 7,
      requestId: 'r1',
    });
    expect(result).toMatchObject({ status: 'resolved', verdict: { outcome: 'wrong', movement: -7, availablePulsos: 0 } });
    const next = await source.getCurrentQuestion('s1', 'q1');
    expect(next.status === 'question' && next.question.availablePulsos).toBe(0);
  });

  it('opens on the recorded wrong result (answered-wrong)', async () => {
    const source = createMockQuestionSource({ scenario: 'answered-wrong', delayMs: 0, now: () => 50_000 });
    expect(await source.getCurrentQuestion('s1')).toMatchObject({
      status: 'answered',
      question: { number: 3 },
      verdict: {
        outcome: 'wrong',
        chosenOptionId: 'q3-a',
        correctOptionId: 'q3-b',
        movement: -5,
        availablePulsos: 52,
        answeredRemainingMs: 9_000,
      },
    });
  });

  it('flags the last question so the next step leaves the session', async () => {
    const source = createMockQuestionSource({ scenario: 'last', delayMs: 0, answerDelayMs: 0, now: () => 0 });
    const last = await source.getCurrentQuestion('s1');
    if (last.status !== 'question') throw new Error('no question');
    expect(last.question.number).toBe(7);
    const result = await source.submitAnswer({
      sessionId: 's1',
      questionId: last.question.questionId,
      optionId: 'q7-c',
      stake: 5,
      requestId: 'r7',
    });
    expect(result).toMatchObject({ status: 'resolved', verdict: { outcome: 'correct', sessionComplete: true } });
    expect(await source.getCurrentQuestion('s1', last.question.questionId)).toEqual({ status: 'session-complete' });
  });

  it('opens on the recorded expired result (answered-expired), without moving the bag', async () => {
    const source = createMockQuestionSource({ scenario: 'answered-expired', delayMs: 0, now: () => 50_000 });
    expect(await source.getCurrentQuestion('s1')).toMatchObject({
      status: 'answered',
      question: { number: 3 },
      verdict: {
        outcome: 'expired',
        chosenOptionId: null,
        correctOptionId: 'q3-b',
        movement: 0,
        availablePulsos: 57,
        answeredRemainingMs: 0,
      },
    });
    const next = await source.getCurrentQuestion('s1', 'q3');
    expect(next.status === 'question' && next.question.number).toBe(4);
  });
});

describe('button under the result (H18)', () => {
  it('reads "Siguiente pregunta" unless the result expelled the player', () => {
    expect(nextActionLabel(null)).toBe('Siguiente pregunta');
    expect(nextActionLabel(CORRECT)).toBe('Siguiente pregunta');
    expect(nextActionLabel({ ...CORRECT, outcome: 'wrong', movement: -5, availablePulsos: 0, expelled: true })).toBe(
      'Continuar',
    );
  });
});
