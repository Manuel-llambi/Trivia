import { beforeEach, describe, expect, it } from '@jest/globals';

import { createMockMatchCardsSource } from '../../home/mock-match-cards-source';
import { createMockMatchDetailSource } from '../../match-detail/mock-match-detail-source';
import { createMockQuestionSource } from '../../question/mock-question-source';
import { nextActionLabel } from '../../question/question-result';
import { mockSessionIdFor } from '../../session-start/mock-session-start-source';
import {
  recordSessionCompleted,
  recordSessionOpened,
  resetMockSessionRegistry,
} from '../../session-start/mock-session-registry';
import { mockExpulsionFor, resetMockExpulsionRegistry } from '../mock-expulsion-registry';
import { createMockExpulsionSource } from '../mock-expulsion-source';

/**
 * H18: the mock adapters play the server, so these tests pin down the behavior the screens
 * rely on: the server expels only when the total bag (available plus reserved) reaches 0, the
 * session ends there with the sheet (no Day summary), the sheet is shown once, and the Match
 * detail and home report the player out.
 */
const MATCH = 'match-viernes';
const SESSION = mockSessionIdFor(MATCH);
const WRONG = 'q3-a';

beforeEach(() => {
  resetMockSessionRegistry();
  resetMockExpulsionRegistry();
  recordSessionOpened(MATCH, SESSION);
});

async function bustAtQuestionThree() {
  const source = createMockQuestionSource({ scenario: 'bust', delayMs: 0, answerDelayMs: 0 });
  const first = await source.getCurrentQuestion(SESSION);
  if (first.status !== 'question') throw new Error('expected a question');
  const answer = await source.submitAnswer({
    sessionId: SESSION,
    questionId: first.question.questionId,
    optionId: WRONG,
    stake: first.question.availablePulsos,
    requestId: 'r1',
  });
  return { source, first, answer };
}

describe('mid-session expulsion', () => {
  it('the result that empties the total bag comes flagged as an expulsion', async () => {
    const { first, answer } = await bustAtQuestionThree();
    expect(first.question.availablePulsos).toBe(5);
    expect(answer).toMatchObject({
      status: 'resolved',
      verdict: { outcome: 'wrong', movement: -5, availablePulsos: 0, expelled: true },
    });
    if (answer.status === 'resolved') expect(nextActionLabel(answer.verdict)).toBe('Continuar');
  });

  it('moving on ends the session with the sheet: no next question and no summary', async () => {
    const { source, first } = await bustAtQuestionThree();
    const next = await source.getCurrentQuestion(SESSION, first.question.questionId);
    expect(next).toEqual({
      status: 'expelled',
      notice: {
        matchId: MATCH,
        moment: 'mid-session',
        finalPosition: 6,
        reflection: { riskiestCount: 3, bagSharePercent: 80 },
      },
    });
    // Repeating the request never skips into another question.
    const again = await source.getCurrentQuestion(SESSION, first.question.questionId);
    expect(again.status).toBe('expelled');
  });

  it('coming back before moving on shows the recorded result first', async () => {
    const { source } = await bustAtQuestionThree();
    const back = await source.getCurrentQuestion(SESSION);
    expect(back).toMatchObject({ status: 'answered', verdict: { expelled: true } });
  });

  it('the sheet is shown once: after it is seen the session reports no notice', async () => {
    const { source, first } = await bustAtQuestionThree();
    await source.getCurrentQuestion(SESSION, first.question.questionId);
    const expulsions = createMockExpulsionSource({ delayMs: 0 });
    expect(await expulsions.getPendingExpulsion(MATCH)).not.toBeNull();
    await expulsions.markExpulsionSeen(MATCH);
    expect(await expulsions.getPendingExpulsion(MATCH)).toBeNull();
    expect(await source.getCurrentQuestion(SESSION)).toEqual({ status: 'expelled', notice: null });
  });

  it('answered-bust opens on the recorded result that emptied the bag', async () => {
    const source = createMockQuestionSource({ scenario: 'answered-bust', delayMs: 0 });
    expect(await source.getCurrentQuestion(SESSION)).toMatchObject({
      status: 'answered',
      verdict: { outcome: 'wrong', movement: -5, availablePulsos: 0, expelled: true },
    });
  });
});

describe('0 available with Pulsos reserved is not an expulsion', () => {
  it('the session goes on with 0 available', async () => {
    const source = createMockQuestionSource({ scenario: 'low-bag', delayMs: 0, answerDelayMs: 0 });
    const first = await source.getCurrentQuestion(SESSION);
    if (first.status !== 'question') throw new Error('expected a question');
    const answer = await source.submitAnswer({
      sessionId: SESSION,
      questionId: first.question.questionId,
      optionId: 'q1-a',
      stake: 7,
      requestId: 'r1',
    });
    expect(answer).toMatchObject({ status: 'resolved', verdict: { availablePulsos: 0, expelled: false } });
    if (answer.status === 'resolved') expect(nextActionLabel(answer.verdict)).toBe('Siguiente pregunta');
    const next = await source.getCurrentQuestion(SESSION, first.question.questionId);
    expect(next).toMatchObject({ status: 'question', question: { number: 2, availablePulsos: 0 } });
    expect(mockExpulsionFor(MATCH)).toBeNull();
  });
});

describe('Match detail and home after an expulsion', () => {
  it('the Match detail reports me out: no session, my row with 0 and "Sin pulsos" at the bottom', async () => {
    await bustAtQuestionThree();
    const detail = await createMockMatchDetailSource({ delayMs: 0 }).getMatchDetail(MATCH);
    expect(detail).toMatchObject({ myStatus: 'out', openSessionId: null, myPosition: 6 });
    const me = detail.ranking[detail.ranking.length - 1];
    expect(me).toMatchObject({ isMe: true, bag: 0, position: 6, status: { kind: 'out' } });
    expect(detail.ranking.slice(0, -1).map((row) => row.position)).toEqual([1, 2, 3, 4, 5]);
  });

  it('the home card turns into "Fuera de la partida" with 0 and the final position', async () => {
    await bustAtQuestionThree();
    const cards = await createMockMatchCardsSource({ delayMs: 0 }).getMatchCards();
    expect(cards.find((card) => card.id === MATCH)).toMatchObject({
      status: 'out',
      bag: 0,
      standing: { kind: 'ranked', position: 6 },
    });
  });
});

describe('expulsion when "ganar la sesión" resolves', () => {
  it('out-unseen: the Match detail reports me out with the sheet pending', async () => {
    const detail = await createMockMatchDetailSource({ scenario: 'out-unseen', delayMs: 0 }).getMatchDetail(MATCH);
    expect(detail.myStatus).toBe('out');
    expect(await createMockExpulsionSource({ delayMs: 0 }).getPendingExpulsion(MATCH)).toMatchObject({
      moment: 'win-session-resolution',
    });
  });

  it('expelled-after-session: only once today\'s session is finished (summary first, N3)', async () => {
    const source = createMockMatchDetailSource({ scenario: 'expelled-after-session', delayMs: 0 });
    expect((await source.getMatchDetail(MATCH)).myStatus).toBe('in-session');
    expect(mockExpulsionFor(MATCH)).toBeNull();
    recordSessionCompleted(SESSION);
    expect((await source.getMatchDetail(MATCH)).myStatus).toBe('out');
    expect(mockExpulsionFor(MATCH)).toMatchObject({ moment: 'win-session-resolution' });
  });
});
