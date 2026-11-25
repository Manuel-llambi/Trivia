import { beforeEach, describe, expect, it } from '@jest/globals';

import { createMockMatchDetailSource } from '../../match-detail/mock-match-detail-source';
import { mockSessionIdFor } from '../../session-start/mock-session-id';
import { createMockSessionStartSource } from '../../session-start/mock-session-start-source';
import {
  recordSessionCompleted,
  recordSessionOpened,
  resetMockSessionRegistry,
  sessionStatusFor,
} from '../../session-start/mock-session-registry';
import { createMockQuestionSource } from '../mock-question-source';
import { restoreAnswered } from '../question-result';

/**
 * H16: leaving a session half way and coming back. The mock adapters play the server, so
 * these tests pin down the server behavior the screens rely on: the clock of the question on
 * screen keeps running while away, a question past 22 s is settled as expired (0 Pulsos, the
 * unsent stake is not lost), questions not delivered yet do not run, and the Match detail
 * reports the open session until the last question.
 */
beforeEach(() => {
  resetMockSessionRegistry();
});

describe('coming back to the question on screen', () => {
  it('shows it with the time the server has left', async () => {
    let clock = 0;
    const source = createMockQuestionSource({ delayMs: 0, now: () => clock });
    const first = await source.getCurrentQuestion('s1');
    expect(first.status === 'question' && first.question.remainingMs).toBe(20_000);
    clock = 8_000; // "Salir", then back 8 s later.
    const back = await source.getCurrentQuestion('s1');
    expect(back.status === 'question' && back.question.remainingMs).toBe(12_000);
  });

  it('between 20 and 22 s it is not settled yet: time 0 and the app waits for the verdict', async () => {
    let clock = 0;
    const source = createMockQuestionSource({ delayMs: 0, now: () => clock });
    await source.getCurrentQuestion('s1');
    clock = 21_000;
    const back = await source.getCurrentQuestion('s1');
    expect(back.status === 'question' && back.question.remainingMs).toBe(0);
  });

  it('after 22 s it comes back settled as expired, with 0 Pulsos and the bag untouched', async () => {
    let clock = 0;
    const source = createMockQuestionSource({ delayMs: 0, now: () => clock });
    await source.getCurrentQuestion('s1');
    clock = 60_000;
    const back = await source.getCurrentQuestion('s1');
    expect(back).toMatchObject({
      status: 'answered',
      question: { number: 1 },
      verdict: { outcome: 'expired', chosenOptionId: null, movement: 0, availablePulsos: 57, answeredRemainingMs: 0 },
    });
    if (back.status !== 'answered') return;
    // The screen rebuilds the expired result (H14) and shows it first.
    expect(restoreAnswered(back.verdict)).toMatchObject({ phase: 'resolved', frozenMs: 0, optionId: null });
    // A late answer for it gets the same recorded verdict, never a second one.
    const late = await source.submitAnswer({
      sessionId: 's1',
      questionId: back.question.questionId,
      optionId: 'q1-c',
      stake: 5,
      requestId: 'late',
    });
    expect(late).toEqual({ status: 'resolved', verdict: back.verdict });
  });

  it('keeps showing a result recorded before leaving, and the next question waits for the player', async () => {
    let clock = 0;
    const source = createMockQuestionSource({ delayMs: 0, answerDelayMs: 0, now: () => clock });
    const first = await source.getCurrentQuestion('s1');
    if (first.status !== 'question') throw new Error('no question');
    clock = 5_000;
    await source.submitAnswer({
      sessionId: 's1',
      questionId: first.question.questionId,
      optionId: 'q1-c',
      stake: 5,
      requestId: 'r1',
    });
    clock = 3_600_000; // Away for an hour with the result on screen.
    const back = await source.getCurrentQuestion('s1');
    expect(back).toMatchObject({ status: 'answered', verdict: { outcome: 'correct', movement: 5 } });
    // Question 2 was never delivered, so its clock starts now, with the full time.
    const next = await source.getCurrentQuestion('s1', first.question.questionId);
    expect(next).toMatchObject({ status: 'question', question: { number: 2, remainingMs: 20_000 } });
  });

  it('reports the closed window when the player comes back too late', async () => {
    const source = createMockQuestionSource({ scenario: 'closed', delayMs: 0 });
    expect(await source.getCurrentQuestion('s1')).toEqual({ status: 'session-closed' });
  });
});

describe('the session record shared by the mock server', () => {
  it('records a started session as open, and as complete after the last question', async () => {
    const start = createMockSessionStartSource({ delayMs: 0 });
    const started = await start.startSession({
      matchId: 'm1',
      requestId: 'start-1',
      stakes: { winSession: 5, atLeast: null },
    });
    expect(started).toMatchObject({ status: 'started', sessionId: mockSessionIdFor('m1') });
    expect(sessionStatusFor('m1')).toEqual({ status: 'open', sessionId: mockSessionIdFor('m1') });

    let clock = 0;
    const questions = createMockQuestionSource({ scenario: 'last', delayMs: 0, answerDelayMs: 0, now: () => clock });
    const last = await questions.getCurrentQuestion(mockSessionIdFor('m1'));
    if (last.status !== 'question') throw new Error('no question');
    expect(last.question.number).toBe(7);
    clock = 3_000;
    await questions.submitAnswer({
      sessionId: mockSessionIdFor('m1'),
      questionId: last.question.questionId,
      optionId: 'q7-c',
      stake: 0,
      requestId: 'r7',
    });
    // Still open while the last result is on screen.
    expect(sessionStatusFor('m1')?.status).toBe('open');
    const done = await questions.getCurrentQuestion(mockSessionIdFor('m1'), last.question.questionId);
    expect(done).toEqual({ status: 'session-complete' });
    expect(sessionStatusFor('m1')).toEqual({ status: 'complete', sessionId: mockSessionIdFor('m1') });
  });

  it('never reopens a finished session', () => {
    recordSessionOpened('m1', 's1');
    recordSessionCompleted('s1');
    recordSessionOpened('m1', 's1');
    expect(sessionStatusFor('m1')?.status).toBe('complete');
  });
});

describe('Match detail with a session half way', () => {
  it('reports the open session, then the session played today', async () => {
    const detail = createMockMatchDetailSource({ scenario: 'in-session', delayMs: 0 });
    expect(await detail.getMatchDetail('m1')).toMatchObject({
      myStatus: 'in-session',
      openSessionId: mockSessionIdFor('m1'),
    });
    recordSessionCompleted(mockSessionIdFor('m1'));
    expect(await detail.getMatchDetail('m1')).toMatchObject({ myStatus: 'played-today', openSessionId: null });
  });

  it('reports my turn when no session started, and never resumes for a player who is out', async () => {
    expect(await createMockMatchDetailSource({ delayMs: 0 }).getMatchDetail('m1')).toMatchObject({
      myStatus: 'to-play',
      openSessionId: null,
    });
    recordSessionOpened('m2', 's2');
    expect(await createMockMatchDetailSource({ scenario: 'out', delayMs: 0 }).getMatchDetail('m2')).toMatchObject({
      myStatus: 'out',
      openSessionId: null,
    });
  });
});
