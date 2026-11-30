import { describe, expect, it } from '@jest/globals';

import { formatNetParts } from '@/features/home/match-card-format';

import {
  buildMyStandingA11yLabel,
  buildRowA11yLabel,
  formatClosingIn,
  formatDaysMissed,
  formatHeaderSubtitle,
  formatRowName,
  formatRowSummary,
  getBottomAction,
  getPlayTarget,
  isDimmedRow,
  showClosedChip,
} from '../match-detail-format';
import type { RankingEntry } from '../match-detail-source';

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;

const entry = (overrides: Partial<RankingEntry> = {}): RankingEntry => ({
  participantId: 'p-2',
  position: 2,
  name: 'Martín',
  initials: 'MA',
  tone: 'violet',
  correctAnswers: 16,
  bag: 112,
  isMe: false,
  status: { kind: 'active' },
  ...overrides,
});

describe('formatClosingIn', () => {
  it('shows whole hours like the reference, rounded down', () => {
    expect(formatClosingIn(6 * HOUR_MS + 20 * MINUTE_MS)).toBe('Cierra en 6 h');
    expect(formatClosingIn(HOUR_MS)).toBe('Cierra en 1 h');
  });

  it('switches to minutes under one hour, rounded up and never "0 min"', () => {
    expect(formatClosingIn(45 * MINUTE_MS)).toBe('Cierra en 45 min');
    expect(formatClosingIn(15_000)).toBe('Cierra en 1 min');
    expect(formatClosingIn(0)).toBe('Cierra en 1 min');
  });
});

describe('formatHeaderSubtitle', () => {
  it('joins player count and closing time while the window is open', () => {
    expect(formatHeaderSubtitle(6, 'open', 6 * HOUR_MS)).toBe('6 jugadores · Cierra en 6 h');
  });

  it('drops the closing time once the server reports the window closed', () => {
    expect(formatHeaderSubtitle(6, 'closed', 0)).toBe('6 jugadores');
  });
});

describe('formatRowSummary', () => {
  it('shows the correct answers of active players, with singular for 1', () => {
    expect(formatRowSummary(17, { kind: 'active' })).toBe('17 aciertos');
    expect(formatRowSummary(1, { kind: 'active' })).toBe('1 acierto');
  });

  it('shows the reason instead of the correct answers (N8)', () => {
    expect(formatRowSummary(4, { kind: 'inactive', daysMissed: 2 })).toBe('No jugó 2 días');
    expect(formatRowSummary(6, { kind: 'out' })).toBe('Sin pulsos');
  });
});

describe('formatDaysMissed', () => {
  it('uses the singular for one day', () => {
    expect(formatDaysMissed(1)).toBe('No jugó 1 día');
    expect(formatDaysMissed(3)).toBe('No jugó 3 días');
  });
});

describe('formatRowName', () => {
  it('calls the own row "Vos"', () => {
    expect(formatRowName({ name: 'Manuel', isMe: true })).toBe('Vos');
    expect(formatRowName({ name: 'Sofía', isMe: false })).toBe('Sofía');
  });
});

describe('isDimmedRow', () => {
  it('dims players who did not play or are out, not active ones', () => {
    expect(isDimmedRow({ kind: 'active' })).toBe(false);
    expect(isDimmedRow({ kind: 'inactive', daysMissed: 2 })).toBe(true);
    expect(isDimmedRow({ kind: 'out' })).toBe(true);
  });
});

describe('buildRowA11yLabel', () => {
  it('reads position, name, summary and pulsos without relying on color', () => {
    expect(buildRowA11yLabel(entry())).toBe('2º, Martín, 16 aciertos, 112 pulsos');
  });

  it('keeps a shared position as delivered by the server', () => {
    expect(buildRowA11yLabel(entry({ isMe: true, name: 'Manuel', correctAnswers: 15 }))).toBe(
      '2º, Vos, 15 aciertos, 112 pulsos',
    );
  });

  it('reads the reason for dimmed rows', () => {
    expect(buildRowA11yLabel(entry({ position: 6, name: 'Camila', bag: 40, status: { kind: 'inactive', daysMissed: 2 } }))).toBe(
      '6º, Camila, No jugó 2 días, 40 pulsos',
    );
    expect(buildRowA11yLabel(entry({ position: 6, bag: 1, status: { kind: 'out' } }))).toBe('6º, Martín, Sin pulsos, 1 pulso');
  });
});

describe('buildMyStandingA11yLabel', () => {
  it('reads the position and the match net in words', () => {
    expect(buildMyStandingA11yLabel(3, 24)).toBe('Tu puesto: 3º, ganaste 24 pulsos');
    expect(buildMyStandingA11yLabel(5, -8)).toBe('Tu puesto: 5º, perdiste 8 pulsos');
    expect(buildMyStandingA11yLabel(4, 0)).toBe('Tu puesto: 4º, sin cambios');
    expect(buildMyStandingA11yLabel(1, 1)).toBe('Tu puesto: 1º, ganaste 1 pulso');
  });
});

describe('getBottomAction', () => {
  it('offers "Jugar la sesión" only when it is my turn and the window is open', () => {
    expect(getBottomAction('open', 'to-play')).toBe('play');
  });

  it('replaces it with "Ver ranking" when the window closed without playing (R6)', () => {
    expect(getBottomAction('closed', 'to-play')).toBe('view-ranking');
  });

  it('shows no button after playing today or when out of the match', () => {
    expect(getBottomAction('open', 'played-today')).toBe('none');
    expect(getBottomAction('closed', 'played-today')).toBe('none');
    expect(getBottomAction('open', 'out')).toBe('none');
    expect(getBottomAction('closed', 'out')).toBe('none');
  });

  it('quick match with the next session ready: "Descubrir tema" after playing (H23)', () => {
    expect(getBottomAction('open', 'played-today', true)).toBe('discover-topic');
    expect(getBottomAction('closed', 'played-today', true)).toBe('discover-topic');
  });

  it('quick match without a next session, or not played yet: the usual buttons (H23)', () => {
    expect(getBottomAction('open', 'played-today', false)).toBe('none');
    expect(getBottomAction('open', 'to-play', true)).toBe('play');
    expect(getBottomAction('open', 'in-session', true)).toBe('resume');
    expect(getBottomAction('open', 'out', true)).toBe('none');
  });
});

describe('resuming an open session (H16)', () => {
  it('keeps the play button while the session is open, and none once its window closed', () => {
    expect(getBottomAction('open', 'in-session')).toBe('resume');
    expect(getBottomAction('closed', 'in-session')).toBe('none');
  });

  it('goes straight to the open session, otherwise to the topic draw', () => {
    expect(getPlayTarget('in-session', 'session-1')).toEqual({ kind: 'session', sessionId: 'session-1' });
    expect(getPlayTarget('to-play', null)).toEqual({ kind: 'topic' });
    expect(getPlayTarget('in-session', null)).toEqual({ kind: 'topic' });
  });
});

describe('showClosedChip', () => {
  it('shows "Cerrada" only when closed and not out (N4 priority)', () => {
    expect(showClosedChip('closed', 'to-play')).toBe(true);
    expect(showClosedChip('closed', 'played-today')).toBe(true);
    expect(showClosedChip('closed', 'out')).toBe(false);
    expect(showClosedChip('open', 'to-play')).toBe(false);
  });
});

describe('formatNetParts', () => {
  it('splits the signed figure from its words, singular with 1', () => {
    expect(formatNetParts(24)).toEqual({ amount: '+24', words: 'pulsos ganados', tone: 'gain' });
    expect(formatNetParts(-8)).toEqual({ amount: '-8', words: 'pulsos perdidos', tone: 'loss' });
    expect(formatNetParts(1)).toEqual({ amount: '+1', words: 'pulso ganado', tone: 'gain' });
    expect(formatNetParts(-1)).toEqual({ amount: '-1', words: 'pulso perdido', tone: 'loss' });
  });

  it('has no figure and no color for zero', () => {
    expect(formatNetParts(0)).toEqual({ amount: null, words: 'sin cambios', tone: 'muted' });
  });
});
