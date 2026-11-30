import { beforeEach, describe, expect, it } from '@jest/globals';

import { createMockDaySummarySource, withFastMode as summaryWithFastMode } from '../../day-summary/mock-day-summary-source';
import { createMockMatchDetailSource, withFastMode as detailWithFastMode } from '../../match-detail/mock-match-detail-source';
import { mockSessionIdFor, parseMockSessionId } from '../../session-start/mock-session-id';
import {
  matchIdForSession,
  recordSessionCompleted,
  recordSessionOpened,
  resetMockSessionRegistry,
} from '../../session-start/mock-session-registry';
import {
  isMockFastMode,
  MOCK_FAST_MODE_FIRST_SESSION,
  MOCK_FAST_MODE_MATCH_ID,
  mockFastNextSession,
  mockFastProgress,
  mockFinalSessionComplete,
  mockTopicRevealKey,
} from '../mock-fast-mode';

/**
 * H23: the mock server of the admin quick mode. These tests pin down what the screens rely on:
 * the session number advances right after a session is played, each session has its own id
 * and its own topic reveal, the next session is ready until the last one, and the summary and
 * Match detail report "Sesión N de 5".
 */
const MATCH = MOCK_FAST_MODE_MATCH_ID;

/** Plays the next session of the quick match to the end, like the topic, session and question mocks. */
function playNextSession(): string {
  const sessionId = mockSessionIdFor(MATCH, mockFastNextSession(MATCH));
  recordSessionOpened(MATCH, sessionId);
  recordSessionCompleted(sessionId);
  return sessionId;
}

beforeEach(() => {
  resetMockSessionRegistry();
});

describe('isMockFastMode', () => {
  it('only the configured match, only when the scenario is on', () => {
    expect(isMockFastMode(MATCH, 'on')).toBe(true);
    expect(isMockFastMode(MATCH, 'off')).toBe(false);
    expect(isMockFastMode('match-laburo-played', 'on')).toBe(false);
  });
});

describe('mockFastProgress', () => {
  it('starts on the first configured session, not played', () => {
    expect(mockFastProgress(MATCH)).toEqual({
      session: MOCK_FAST_MODE_FIRST_SESSION,
      totalSessions: 5,
      played: false,
      nextSessionReady: false,
    });
  });

  it('a session being played is still the current one', () => {
    recordSessionOpened(MATCH, mockSessionIdFor(MATCH, 3));
    expect(mockFastProgress(MATCH)).toMatchObject({ session: 3, played: false, nextSessionReady: false });
  });

  it('once played, the next session is ready right away', () => {
    playNextSession();
    expect(mockFastProgress(MATCH)).toEqual({ session: 3, totalSessions: 5, played: true, nextSessionReady: true });
    expect(mockFastNextSession(MATCH)).toBe(4);
  });

  it('after session 5 there is no next session', () => {
    playNextSession();
    playNextSession();
    playNextSession();
    expect(mockFastProgress(MATCH)).toEqual({ session: 5, totalSessions: 5, played: true, nextSessionReady: false });
  });
});

describe('session ids', () => {
  it('one id per session number, and back to the match', () => {
    const sessionId = mockSessionIdFor(MATCH, 4);
    expect(sessionId).toBe('mock-session-match-viernes-session-4');
    expect(parseMockSessionId(sessionId)).toEqual({ matchId: MATCH, session: 4 });
    // Even when the session was opened in an earlier run (not in memory).
    expect(matchIdForSession(sessionId)).toBe(MATCH);
  });

  it('a normal session id carries the match and no session number', () => {
    const sessionId = mockSessionIdFor(MATCH);
    expect(sessionId).toBe('mock-session-match-viernes');
    expect(parseMockSessionId(sessionId)).toEqual({ matchId: MATCH, session: null });
    expect(matchIdForSession(sessionId)).toBe(MATCH);
  });

  it('an id without the mock prefix is taken as the match id', () => {
    expect(parseMockSessionId('m1')).toEqual({ matchId: 'm1', session: null });
  });
});

describe('mockTopicRevealKey', () => {
  it('a quick match draws a new topic per session', () => {
    expect(mockTopicRevealKey(MATCH, 'on')).toBe(`${MATCH}#3`);
    playNextSession();
    expect(mockTopicRevealKey(MATCH, 'on')).toBe(`${MATCH}#4`);
  });

  it('a normal match keeps one reveal per match and day', () => {
    expect(mockTopicRevealKey(MATCH, 'off')).toBe(MATCH);
  });
});

describe('mockFinalSessionComplete', () => {
  it('a quick match ends only after session 5', () => {
    playNextSession();
    expect(mockFinalSessionComplete(MATCH, 'on')).toBe(false);
    playNextSession();
    playNextSession();
    expect(mockFinalSessionComplete(MATCH, 'on')).toBe(true);
  });

  it('a normal match ends with today\'s session', () => {
    expect(mockFinalSessionComplete(MATCH, 'off')).toBe(false);
    playNextSession();
    expect(mockFinalSessionComplete(MATCH, 'off')).toBe(true);
  });
});

describe('Match detail of a quick match', () => {
  it('reports the session number and "Descubrir tema" once the session is played', async () => {
    const detail = await createMockMatchDetailSource({ delayMs: 0 }).getMatchDetail(MATCH);
    expect(detailWithFastMode(detail)).toMatchObject({ day: 3, totalDays: 5, fastMode: true, nextSessionReady: false });

    playNextSession();
    const played = detailWithFastMode({ ...detail, myStatus: 'played-today' });
    expect(played).toMatchObject({ day: 3, fastMode: true, nextSessionReady: true });
  });

  it('never offers a next session to a player who has not played it', async () => {
    playNextSession();
    const detail = await createMockMatchDetailSource({ delayMs: 0 }).getMatchDetail(MATCH);
    expect(detailWithFastMode({ ...detail, myStatus: 'out' }).nextSessionReady).toBe(false);
  });
});

describe('Day summary of a quick match', () => {
  it('quick mode with the session number; "Descubrir tema" until session 5', async () => {
    const source = createMockDaySummarySource({ delayMs: 0 });
    const fourth = summaryWithFastMode(await source.getDaySummary(mockSessionIdFor(MATCH, 4)), 'on');
    expect(fourth).toMatchObject({ matchId: MATCH, mode: 'quick', day: 4, totalDays: 5, isFinalDay: false });

    const fifth = summaryWithFastMode(await source.getDaySummary(mockSessionIdFor(MATCH, 5)), 'on');
    expect(fifth).toMatchObject({ mode: 'quick', day: 5, isFinalDay: true });
  });

  it('a normal match is left as is', async () => {
    const summary = await createMockDaySummarySource({ delayMs: 0 }).getDaySummary('mock-session-match-viernes');
    expect(summaryWithFastMode(summary, 'off')).toEqual(summary);
  });
});
