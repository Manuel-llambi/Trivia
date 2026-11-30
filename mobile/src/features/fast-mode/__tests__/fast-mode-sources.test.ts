import { beforeEach, describe, expect, it } from '@jest/globals';

import { createMockDaySummarySource } from '../../day-summary/mock-day-summary-source';
import { recordMockExpulsion, resetMockExpulsionRegistry } from '../../expulsion/mock-expulsion-registry';
import type { HomeMatch } from '../../home/match-cards-source';
import { createMockMatchCardsSource } from '../../home/mock-match-cards-source';
import { createMockMatchDetailSource } from '../../match-detail/mock-match-detail-source';
import { mockSessionIdFor } from '../../session-start/mock-session-id';
import {
  recordSessionCompleted,
  recordSessionOpened,
  resetMockSessionRegistry,
} from '../../session-start/mock-session-registry';
import { createMockSessionStartSource } from '../../session-start/mock-session-start-source';
import { createMockTopicRevealSource } from '../../topic-reveal/mock-topic-reveal-source';
import { createMockTopicStakesSource } from '../../topic-stakes/mock-topic-stakes-source';
import { MOCK_FAST_MODE_MATCH_ID, mockFastNextSession } from '../mock-fast-mode';

/**
 * H23 wiring through the full mock sources, with quick mode turned on through the
 * `fastModeScenario` option (the runtime default stays `off`).
 */
const MATCH = MOCK_FAST_MODE_MATCH_ID;
const on = { delayMs: 0, fastModeScenario: 'on' } as const;

function playNextSession(): string {
  const sessionId = mockSessionIdFor(MATCH, mockFastNextSession(MATCH));
  recordSessionOpened(MATCH, sessionId);
  recordSessionCompleted(sessionId);
  return sessionId;
}

function expel(): void {
  recordMockExpulsion({
    matchId: MATCH,
    moment: 'win-session-resolution',
    finalPosition: 6,
    reflection: { riskiestCount: 3, bagSharePercent: 80 },
  });
}

const quickCard = (cards: HomeMatch[]) => cards.find((card) => card.id === MATCH);

beforeEach(() => {
  resetMockSessionRegistry();
  resetMockExpulsionRegistry();
});

describe('Match detail source with quick mode on', () => {
  it('numbers by session and offers the next draw once the session is played', async () => {
    const source = createMockMatchDetailSource(on);
    expect(await source.getMatchDetail(MATCH)).toMatchObject({
      day: 3,
      totalDays: 5,
      fastMode: true,
      myStatus: 'to-play',
      nextSessionReady: false,
    });

    playNextSession();
    expect(await source.getMatchDetail(MATCH)).toMatchObject({
      day: 3,
      fastMode: true,
      myStatus: 'played-today',
      nextSessionReady: true,
    });
  });

  it('stays a normal match with the default scenario', async () => {
    const detail = await createMockMatchDetailSource({ delayMs: 0 }).getMatchDetail(MATCH);
    expect(detail.fastMode).toBeUndefined();
  });

  it('records the lost day before numbering by session (closed window, never started)', async () => {
    const detail = await createMockMatchDetailSource({ ...on, scenario: 'closed' }).getMatchDetail(MATCH);
    expect(detail).toMatchObject({ windowStatus: 'closed', myStatus: 'to-play', day: 3, fastMode: true });
    expect(detail.ranking.find((row) => row.isMe)?.status).toEqual({ kind: 'inactive', daysMissed: 1 });
  });

  it('an expelled player keeps the quick header but is never offered the next session', async () => {
    playNextSession();
    expel();
    const detail = await createMockMatchDetailSource(on).getMatchDetail(MATCH);
    expect(detail).toMatchObject({ myStatus: 'out', fastMode: true, day: 3, nextSessionReady: false });
  });
});

describe('Home cards source with quick mode on', () => {
  it('full card of the session to play, only for the quick match', async () => {
    const cards = await createMockMatchCardsSource(on).getMatchCards();
    expect(quickCard(cards)).toMatchObject({ status: 'playable', day: 3, totalDays: 5, fastMode: true });
    expect(cards.filter((card) => card.fastMode)).toHaveLength(1);
  });

  it('turns into the compact "Jugada hoy" card with the next session ready', async () => {
    const source = createMockMatchCardsSource(on);
    playNextSession();
    expect(quickCard(await source.getMatchCards())).toEqual(
      expect.objectContaining({
        status: 'played-today',
        day: 3,
        totalDays: 5,
        correctAnswers: 20,
        fastMode: true,
        nextSessionReady: true,
      }),
    );
  });

  it('after session 5 the compact card has no next session', async () => {
    const source = createMockMatchCardsSource(on);
    playNextSession();
    playNextSession();
    playNextSession();
    expect(quickCard(await source.getMatchCards())).toMatchObject({
      status: 'played-today',
      day: 5,
      nextSessionReady: false,
    });
  });

  it('an expelled quick match is a full "Fuera de la partida" card, still numbered by session', async () => {
    playNextSession();
    expel();
    expect(quickCard(await createMockMatchCardsSource(on).getMatchCards())).toMatchObject({
      status: 'out',
      bag: 0,
      day: 3,
      fastMode: true,
    });
  });

  it('stays a normal match with the default scenario', async () => {
    const card = quickCard(await createMockMatchCardsSource({ delayMs: 0 }).getMatchCards());
    expect(card).toMatchObject({ status: 'playable', day: 3 });
    expect(card?.fastMode).toBeUndefined();
  });
});

describe('Session start source with quick mode on', () => {
  const request = (requestId: string) => ({ matchId: MATCH, requestId, stakes: { winSession: 0, atLeast: null } });

  it('opens one session id per session number', async () => {
    const source = createMockSessionStartSource(on);
    const third = await source.startSession(request('a'));
    expect(third).toMatchObject({ status: 'started', sessionId: mockSessionIdFor(MATCH, 3) });

    recordSessionCompleted(mockSessionIdFor(MATCH, 3));
    expect(await source.startSession(request('b'))).toMatchObject({ sessionId: mockSessionIdFor(MATCH, 4) });
  });

  it('keeps one session per match and day with the default scenario', async () => {
    const started = await createMockSessionStartSource({ delayMs: 0 }).startSession(request('a'));
    expect(started).toMatchObject({ sessionId: mockSessionIdFor(MATCH) });
  });
});

describe('Topic sources with quick mode on', () => {
  it('draws again with another topic for each session', async () => {
    const source = createMockTopicRevealSource(on);
    expect((await source.revealTopic(MATCH)).topic.name).toBe('Geografía');
    expect(await source.getTopicRevealStatus(MATCH)).toMatchObject({ revealed: true });

    playNextSession();
    expect(await source.getTopicRevealStatus(MATCH)).toEqual({ matchId: MATCH, revealed: false });
    expect((await source.revealTopic(MATCH)).topic.name).toBe('Historia');
  });

  it('fixes the players standing per session', async () => {
    const source = createMockTopicStakesSource(on);
    expect((await source.getTopicStakeContext(MATCH)).winSession.standingAtOpen).toBe(6);
    playNextSession();
    playNextSession();
    expect((await source.getTopicStakeContext(MATCH)).winSession.standingAtOpen).toBe(5);
  });
});

describe('Day summary source with quick mode on', () => {
  it('reports the session number and the last session', async () => {
    const summary = await createMockDaySummarySource(on).getDaySummary(mockSessionIdFor(MATCH, 5));
    expect(summary).toMatchObject({ matchId: MATCH, mode: 'quick', day: 5, totalDays: 5, isFinalDay: true });
  });
});
