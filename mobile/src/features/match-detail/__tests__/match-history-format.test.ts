import { describe, expect, it } from '@jest/globals';

import {
  buildHistoryRowA11yLabel,
  formatDayCorrectAnswers,
  formatDayNet,
  formatHistoryLabel,
} from '../match-history-format';
import type { HistoryDay } from '../match-history-source';

const played = (overrides: Partial<Extract<HistoryDay, { kind: 'played' }>> = {}): HistoryDay => ({
  kind: 'played',
  day: 2,
  topic: 'Historia',
  correctAnswers: 5,
  questionCount: 7,
  net: 12,
  sessionWinPending: false,
  ...overrides,
});

describe('formatDayNet', () => {
  it('signs and colors gains and losses', () => {
    expect(formatDayNet(12)).toEqual({ text: '+12', tone: 'gain' });
    expect(formatDayNet(-8)).toEqual({ text: '-8', tone: 'loss' });
    expect(formatDayNet(1)).toEqual({ text: '+1', tone: 'gain' });
  });

  it('shows zero without sign and muted, never red', () => {
    expect(formatDayNet(0)).toEqual({ text: '0', tone: 'muted' });
  });
});

describe('formatDayCorrectAnswers', () => {
  it('reads "N de 7 aciertos", plural even with 0 or 1', () => {
    expect(formatDayCorrectAnswers(5, 7)).toBe('5 de 7 aciertos');
    expect(formatDayCorrectAnswers(1, 7)).toBe('1 de 7 aciertos');
    expect(formatDayCorrectAnswers(0, 7)).toBe('0 de 7 aciertos');
  });
});

describe('formatHistoryLabel', () => {
  it('builds the played row label like the PO format', () => {
    expect(formatHistoryLabel(played())).toBe('Día 2 · Historia · 5 de 7 aciertos');
  });

  it('labels an unplayed day and the expulsion day', () => {
    expect(formatHistoryLabel({ kind: 'not-played', day: 2 })).toBe('Día 2 · No jugaste');
    expect(formatHistoryLabel({ kind: 'out', day: 3 })).toBe('Día 3 · Te quedaste sin pulsos');
  });
});

describe('buildHistoryRowA11yLabel', () => {
  it('reads the whole row as one phrase without relying on color', () => {
    expect(buildHistoryRowA11yLabel(played())).toBe('Día 2, Historia, 5 de 7 aciertos, más 12 pulsos');
  });

  it('reads losses, zero and the singular in words', () => {
    expect(buildHistoryRowA11yLabel(played({ net: -8 }))).toBe('Día 2, Historia, 5 de 7 aciertos, menos 8 pulsos');
    expect(buildHistoryRowA11yLabel(played({ net: -1 }))).toBe('Día 2, Historia, 5 de 7 aciertos, menos 1 pulso');
    expect(buildHistoryRowA11yLabel(played({ net: 0 }))).toBe('Día 2, Historia, 5 de 7 aciertos, 0 pulsos');
  });

  it('mentions a pending "ganar la sesión" apart from the net', () => {
    expect(buildHistoryRowA11yLabel(played({ day: 1, net: 6, sessionWinPending: true }))).toBe(
      'Día 1, Historia, 5 de 7 aciertos, más 6 pulsos, ganar la sesión pendiente',
    );
  });

  it('reads unplayed and expulsion days', () => {
    expect(buildHistoryRowA11yLabel({ kind: 'not-played', day: 2 })).toBe('Día 2, no jugaste');
    expect(buildHistoryRowA11yLabel({ kind: 'out', day: 3 })).toBe('Día 3, te quedaste sin pulsos');
  });
});
