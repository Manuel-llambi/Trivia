import { describe, expect, it } from '@jest/globals';

import {
  buildExpulsionSheetCopy,
  EXPULSION_ACTION,
  EXPULSION_TITLE,
  EXPULSION_WHAT_NEXT,
  formatReflection,
  formatWhatHappened,
} from '../expulsion-format';
import type { ExpulsionNotice } from '../expulsion-source';

const NOTICE: ExpulsionNotice = {
  matchId: 'match-viernes',
  moment: 'mid-session',
  finalPosition: 4,
  reflection: { riskiestCount: 3, bagSharePercent: 80 },
};

describe('what happened', () => {
  it('says it without guilt and adds the final position with º', () => {
    expect(formatWhatHappened(4)).toBe('Te quedaste sin pulsos en esta partida. Quedaste 4º.');
  });
});

describe('reflection', () => {
  it('uses the figures the server sent (MVP sentence)', () => {
    expect(formatReflection({ riskiestCount: 3, bagSharePercent: 80 })).toBe(
      'Tus 3 preguntas de mayor riesgo sumaron el 80% de tu bolsa.',
    );
  });

  it('is singular with one question', () => {
    expect(formatReflection({ riskiestCount: 1, bagSharePercent: 100 })).toBe(
      'Tu pregunta de mayor riesgo sumó el 100% de tu bolsa.',
    );
  });

  it('can show high percentages (no stake caps since 23/11/2026)', () => {
    expect(formatReflection({ riskiestCount: 2, bagSharePercent: 100 })).toBe(
      'Tus 2 preguntas de mayor riesgo sumaron el 100% de tu bolsa.',
    );
  });

  it('is left out without figures or with unusable ones', () => {
    expect(formatReflection(null)).toBeNull();
    expect(formatReflection({ riskiestCount: 0, bagSharePercent: 80 })).toBeNull();
    expect(formatReflection({ riskiestCount: 3, bagSharePercent: Number.NaN })).toBeNull();
    expect(formatReflection({ riskiestCount: 3, bagSharePercent: -5 })).toBeNull();
  });
});

describe('sheet copy', () => {
  it('reads title, what happened, what next and the reflection, with one action', () => {
    expect(buildExpulsionSheetCopy(NOTICE)).toEqual({
      title: EXPULSION_TITLE,
      whatHappened: 'Te quedaste sin pulsos en esta partida. Quedaste 4º.',
      whatNext: EXPULSION_WHAT_NEXT,
      reflection: 'Tus 3 preguntas de mayor riesgo sumaron el 80% de tu bolsa.',
      action: 'Ver ranking',
    });
    expect(EXPULSION_ACTION).toBe('Ver ranking');
  });

  it('has the three "qué sigue" lines derived from the MVP', () => {
    expect(EXPULSION_WHAT_NEXT).toEqual([
      'Seguís viendo el ranking.',
      'No jugás los días que faltan.',
      'Tus otras partidas siguen.',
    ]);
  });

  it('never uses betting or guilt words', () => {
    const copy = buildExpulsionSheetCopy(NOTICE);
    const text = [copy.title, copy.whatHappened, ...copy.whatNext, copy.reflection, copy.action].join(' ').toLowerCase();
    for (const word of ['apuesta', 'apostar', 'monedas', 'perdiste todo']) expect(text).not.toContain(word);
  });
});
