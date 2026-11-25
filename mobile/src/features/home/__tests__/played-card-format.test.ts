import { describe, expect, it } from '@jest/globals';

import {
  buildPlayedCardA11yLabel,
  formatCorrectAnswers,
  formatNextOpening,
  formatPlayedStanding,
  formatPlayedSummary,
} from '../played-card-format';

// Built with the local-time Date constructor so the tests pass in any time zone.
// Monday 23 November 2026, 20:40 local time.
const NOW = new Date(2026, 10, 23, 20, 40).getTime();
const iso = (...args: [number, number, number, number, number]) => new Date(...args).toISOString();

describe('formatNextOpening', () => {
  it('reads "mañana" for the next local midnight, like the reference', () => {
    expect(formatNextOpening(iso(2026, 10, 24, 0, 0), NOW)).toBe('Abre mañana 00:00');
  });

  it('counts down in hours and minutes on the same day', () => {
    expect(formatNextOpening(iso(2026, 10, 23, 23, 0), new Date(2026, 10, 23, 19, 40).getTime())).toBe(
      'Abre en 3 h 20 min',
    );
  });

  it('drops the minutes when they are zero and the hours when under one hour', () => {
    expect(formatNextOpening(iso(2026, 10, 23, 23, 40), NOW)).toBe('Abre en 3 h');
    expect(formatNextOpening(iso(2026, 10, 23, 21, 25), NOW)).toBe('Abre en 45 min');
  });

  it('rounds partial minutes up and never shows "0 min"', () => {
    expect(formatNextOpening(new Date(NOW + 15_000).toISOString(), NOW)).toBe('Abre en 1 min');
    expect(formatNextOpening(new Date(NOW).toISOString(), NOW)).toBe('Abre en 1 min');
  });

  it('names the weekday when it opens later in the week', () => {
    expect(formatNextOpening(iso(2026, 10, 26, 0, 0), NOW)).toBe('Abre el jueves 00:00');
    expect(formatNextOpening(iso(2026, 10, 25, 9, 5), NOW)).toBe('Abre el miércoles 09:05');
  });

  it('falls back to day/month a week or more ahead', () => {
    expect(formatNextOpening(iso(2026, 10, 30, 0, 0), NOW)).toBe('Abre el 30/11 00:00');
  });

  it('uses local calendar days across the month boundary', () => {
    const lateNov30 = new Date(2026, 10, 30, 23, 0).getTime();
    expect(formatNextOpening(iso(2026, 11, 1, 0, 0), lateNov30)).toBe('Abre mañana 00:00');
  });
});

describe('formatCorrectAnswers', () => {
  it('pluralizes, with singular for 1', () => {
    expect(formatCorrectAnswers(11)).toBe('11 aciertos');
    expect(formatCorrectAnswers(1)).toBe('1 acierto');
    expect(formatCorrectAnswers(0)).toBe('0 aciertos');
  });
});

describe('formatPlayedStanding', () => {
  it('uses the ordinal with º (the reference "2°" is a typo)', () => {
    expect(formatPlayedStanding({ kind: 'ranked', position: 2 })).toBe('Vas 2º');
  });

  it('reads "Todos 0" while everyone is even', () => {
    expect(formatPlayedStanding({ kind: 'all-even' })).toBe('Todos 0');
  });
});

describe('formatPlayedSummary', () => {
  it('builds the reference line with cumulative correct answers', () => {
    expect(formatPlayedSummary({ kind: 'ranked', position: 2 }, 11, iso(2026, 10, 24, 0, 0), NOW)).toBe(
      'Vas 2º · 11 aciertos · Abre mañana 00:00',
    );
  });

  it('quick match: no opening to wait for (H23)', () => {
    expect(formatPlayedSummary({ kind: 'ranked', position: 2 }, 20, iso(2026, 10, 24, 0, 0), NOW, true)).toBe(
      'Vas 2º · 20 aciertos',
    );
  });
});

describe('buildPlayedCardA11yLabel', () => {
  it('names the match first, then its state and the summary', () => {
    expect(
      buildPlayedCardA11yLabel('Los del laburo', 'Día 2 de 5', { kind: 'ranked', position: 2 }, 11, iso(2026, 10, 24, 0, 0), NOW),
    ).toBe('Los del laburo, jugada hoy, Día 2 de 5. Vas 2º, 11 aciertos, Abre mañana 00:00');
  });

  it('quick match: says so and drops the opening (H23)', () => {
    expect(
      buildPlayedCardA11yLabel(
        'Trivia de los viernes',
        'Sesión 3 de 5',
        { kind: 'ranked', position: 2 },
        20,
        iso(2026, 10, 24, 0, 0),
        NOW,
        true,
      ),
    ).toBe('Trivia de los viernes, jugada hoy, modo rápido, Sesión 3 de 5. Vas 2º, 20 aciertos');
  });
});
