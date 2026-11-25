import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';

import { resetMockExpulsionRegistry } from '../../expulsion/mock-expulsion-registry';
import { mockSessionIdFor } from '../../session-start/mock-session-id';
import { recordSessionOpened, resetMockSessionRegistry } from '../../session-start/mock-session-registry';
import { cardShowsMissedSessionNotice } from '../match-card-format';
import type { HomeMatch, MatchCardData, MatchCardsSource } from '../match-cards-source';
import { createMockMatchCardsSource } from '../mock-match-cards-source';

/**
 * H22 + H16: the home mock closes a card whose window passed, but asks the shared session
 * registry (the same one the Match detail reads) whether today's session was started, so a
 * started session is never shown as "Esta sesión cerró sin jugarse".
 */
const MATCH = 'match-viernes';

const fullCard = (cards: HomeMatch[]) => cards.find((card) => card.id === MATCH) as MatchCardData;

/** Loads the cards once the `closing` window (15 s) has passed. */
async function cardsAfterClose(source: MatchCardsSource): Promise<HomeMatch[]> {
  jest.setSystemTime(Date.now() + 20 * 1000);
  const pending = source.getMatchCards();
  jest.runAllTimers();
  return pending;
}

beforeEach(() => {
  resetMockSessionRegistry();
  resetMockExpulsionRegistry();
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('home card once the window closes', () => {
  it('never started: closed with the missed session notice', async () => {
    const card = fullCard(await cardsAfterClose(createMockMatchCardsSource({ scenario: 'closing', delayMs: 0 })));
    expect(card.status).toBe('closed');
    expect(cardShowsMissedSessionNotice(card)).toBe(true);
  });

  it('started before the close: closed, but not a missed session (like the Match detail)', async () => {
    const source = createMockMatchCardsSource({ scenario: 'closing', delayMs: 0 });
    recordSessionOpened(MATCH, mockSessionIdFor(MATCH));
    const card = fullCard(await cardsAfterClose(source));
    expect(card).toMatchObject({ status: 'closed', sessionStarted: true });
    expect(cardShowsMissedSessionNotice(card)).toBe(false);
  });

  it('a card already closed by the server also checks the registry', async () => {
    const source = createMockMatchCardsSource({ scenario: 'missed', delayMs: 0 });
    recordSessionOpened(MATCH, mockSessionIdFor(MATCH));
    const card = fullCard(await cardsAfterClose(source));
    expect(cardShowsMissedSessionNotice(card)).toBe(false);
  });

  it('while the window is open a started session stays playable', async () => {
    const source = createMockMatchCardsSource({ scenario: 'closing', delayMs: 0 });
    recordSessionOpened(MATCH, mockSessionIdFor(MATCH));
    const pending = source.getMatchCards();
    jest.runAllTimers();
    const card = fullCard(await pending);
    expect(card.status).toBe('playable');
    expect(card.sessionStarted).toBeUndefined();
  });
});
