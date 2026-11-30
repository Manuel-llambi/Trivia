import { describe, expect, it } from '@jest/globals';

import { detailShowsMissedSessionNotice, formatRowSummary, getBottomAction } from '../match-detail-format';
import type { MatchDetail, RankingEntry } from '../match-detail-source';
import { createMockMatchDetailSource, withMissedDay } from '../mock-match-detail-source';

const me = (overrides: Partial<RankingEntry> = {}): RankingEntry => ({
  participantId: 'p-me',
  position: 3,
  name: 'Manuel',
  initials: 'VO',
  tone: 'sky',
  correctAnswers: 15,
  bag: 104,
  isMe: true,
  status: { kind: 'active' },
  ...overrides,
});

const other: RankingEntry = { ...me(), participantId: 'p-2', name: 'Camila', isMe: false, status: { kind: 'inactive', daysMissed: 2 } };

const detail = (overrides: Partial<MatchDetail> = {}): MatchDetail => ({
  id: 'm',
  title: 'Trivia de los viernes',
  day: 3,
  totalDays: 5,
  playerCount: 6,
  closesAt: '2026-11-25T00:00:00.000Z',
  windowStatus: 'closed',
  myStatus: 'to-play',
  openSessionId: null,
  myPosition: 3,
  myNet: 24,
  ranking: [me(), other],
  ...overrides,
});

describe('detailShowsMissedSessionNotice', () => {
  it('shows when the window closed and the session was never started', () => {
    expect(detailShowsMissedSessionNotice('closed', 'to-play')).toBe(true);
  });

  it('does not show while open, after playing, with a started session (H16) or when out (N4)', () => {
    expect(detailShowsMissedSessionNotice('open', 'to-play')).toBe(false);
    expect(detailShowsMissedSessionNotice('closed', 'played-today')).toBe(false);
    expect(detailShowsMissedSessionNotice('closed', 'in-session')).toBe(false);
    expect(detailShowsMissedSessionNotice('closed', 'out')).toBe(false);
  });

  it('goes with the neutral "Ver ranking" and never with "Jugar la sesión"', () => {
    expect(getBottomAction('closed', 'to-play')).toBe('view-ranking');
  });
});

describe('own row of a lost day (N8)', () => {
  it('reads "No jugó 1 día" / "No jugó 2 días" like the others', () => {
    expect(formatRowSummary(15, { kind: 'inactive', daysMissed: 1 })).toBe('No jugó 1 día');
    expect(formatRowSummary(15, { kind: 'inactive', daysMissed: 2 })).toBe('No jugó 2 días');
  });
});

describe('withMissedDay (mock server)', () => {
  it('marks only my row with one more missed day and moves no Pulsos', () => {
    const result = withMissedDay(detail());
    expect(result.ranking[0]).toEqual(me({ status: { kind: 'inactive', daysMissed: 1 } }));
    expect(result.ranking[1]).toBe(other);
    expect(result.myNet).toBe(24);
    expect(result.myPosition).toBe(3);
  });

  it('adds to the days already missed', () => {
    const result = withMissedDay(detail({ ranking: [me({ status: { kind: 'inactive', daysMissed: 1 } })] }));
    expect(result.ranking[0].status).toEqual({ kind: 'inactive', daysMissed: 2 });
  });

  it('leaves open windows, played days, started sessions and expulsions alone', () => {
    for (const state of [
      detail({ windowStatus: 'open' }),
      detail({ myStatus: 'played-today' }),
      detail({ myStatus: 'in-session', openSessionId: 's' }),
      detail({ myStatus: 'out' }),
    ]) {
      expect(withMissedDay(state)).toBe(state);
    }
  });

  it('reports the lost day in the closed scenarios', async () => {
    const closed = await createMockMatchDetailSource({ scenario: 'closed', delayMs: 0 }).getMatchDetail('h22-closed');
    expect(closed).toMatchObject({ windowStatus: 'closed', myStatus: 'to-play', myNet: 24 });
    expect(closed.ranking.find((row) => row.isMe)?.status).toEqual({ kind: 'inactive', daysMissed: 1 });

    const several = await createMockMatchDetailSource({ scenario: 'missed-several', delayMs: 0 }).getMatchDetail('h22-several');
    expect(several).toMatchObject({ windowStatus: 'closed', myStatus: 'to-play', myNet: 0 });
    expect(several.ranking.find((row) => row.isMe)?.status).toEqual({ kind: 'inactive', daysMissed: 2 });
  });
});
