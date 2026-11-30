import { describe, expect, it } from '@jest/globals';

import { getHomeTabContent, isHomeTabEmpty } from '../home-tabs';
import type { HomeMatch, MatchCardData, MatchCardStatus, PlayedTodayCardData } from '../match-cards-source';

const full = (id: string, status: MatchCardStatus): MatchCardData => ({
  id,
  title: id,
  playerCount: 4,
  avatars: [],
  day: 3,
  totalDays: 5,
  closesAt: '2026-11-24T03:00:00.000Z',
  bag: 50,
  net: 0,
  standing: { kind: 'all-even' },
  status,
});

const played = (id: string): PlayedTodayCardData => ({
  id,
  title: id,
  avatars: [],
  day: 2,
  totalDays: 5,
  standing: { kind: 'ranked', position: 2 },
  correctAnswers: 11,
  nextSessionOpensAt: '2026-11-24T03:00:00.000Z',
  status: 'played-today',
});

// Server order, mixing every status.
const matches: HomeMatch[] = [
  full('playable-1', 'playable'),
  played('played-1'),
  full('closed-1', 'closed'),
  full('out-1', 'out'),
  full('playable-2', 'playable'),
  played('played-2'),
];

/** H23: a played quick match, with or without its next session ready. */
const fastPlayed = (id: string, nextSessionReady: boolean): PlayedTodayCardData => ({
  ...played(id),
  fastMode: true,
  nextSessionReady,
});

const ids = (cards: readonly { id: string }[]) => cards.map((card) => card.id);

describe('getHomeTabContent', () => {
  it('"Te toca" shows only playable cards, without the played group', () => {
    const content = getHomeTabContent(matches, 'your-turn');
    expect(ids(content.fullCards)).toEqual(['playable-1', 'playable-2']);
    expect(content.playedToday).toEqual([]);
    expect(content.showPlayedTodayLabel).toBe(false);
  });

  it('"Jugadas" shows only the compact cards, without the label (provisional)', () => {
    const content = getHomeTabContent(matches, 'played');
    expect(content.fullCards).toEqual([]);
    expect(ids(content.playedToday)).toEqual(['played-1', 'played-2']);
    expect(content.showPlayedTodayLabel).toBe(false);
  });

  it('"Todas" shows full cards in server order (including Cerrada and Fuera) above the labeled group', () => {
    const content = getHomeTabContent(matches, 'all');
    expect(ids(content.fullCards)).toEqual(['playable-1', 'closed-1', 'out-1', 'playable-2']);
    expect(ids(content.playedToday)).toEqual(['played-1', 'played-2']);
    expect(content.showPlayedTodayLabel).toBe(true);
  });

  it('"Todas" hides the label when nothing was played today', () => {
    const content = getHomeTabContent([full('playable-1', 'playable')], 'all');
    expect(content.showPlayedTodayLabel).toBe(false);
  });
});

describe('isHomeTabEmpty', () => {
  it('is empty for "Te toca" when everything was already played', () => {
    expect(isHomeTabEmpty(getHomeTabContent([played('p')], 'your-turn'))).toBe(true);
  });

  it('is empty for "Jugadas" when nothing was played today', () => {
    expect(isHomeTabEmpty(getHomeTabContent([full('a', 'playable'), full('b', 'out')], 'played'))).toBe(true);
  });

  it('is not empty for "Todas" with only terminal cards', () => {
    expect(isHomeTabEmpty(getHomeTabContent([full('c', 'closed')], 'all'))).toBe(false);
  });
});

describe('quick match (H23)', () => {
  const withFast: HomeMatch[] = [...matches, fastPlayed('fast-ready', true), fastPlayed('fast-last', false)];

  it('"Te toca" also lists a played quick match whose next session is ready ("Descubrir tema")', () => {
    const content = getHomeTabContent(withFast, 'your-turn');
    expect(ids(content.fullCards)).toEqual(['playable-1', 'playable-2']);
    expect(ids(content.playedToday)).toEqual(['fast-ready']);
    expect(content.showPlayedTodayLabel).toBe(false);
  });

  it('"Jugadas" and "Todas" keep every played card, quick or not', () => {
    expect(ids(getHomeTabContent(withFast, 'played').playedToday)).toEqual([
      'played-1',
      'played-2',
      'fast-ready',
      'fast-last',
    ]);
    expect(ids(getHomeTabContent(withFast, 'all').playedToday)).toHaveLength(4);
  });
});
