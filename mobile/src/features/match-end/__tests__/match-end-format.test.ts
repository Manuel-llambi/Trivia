import { describe, expect, it } from '@jest/globals';

import {
  formatAchievementRows,
  formatMatchEndAnnouncement,
  formatPrize,
  formatWinners,
  formatMatchEndPosition,
  formatProgressLines,
  formatResultBlock,
  formatResultBlockLabel,
  formatRingLabel,
} from '../match-end-format';

describe('position', () => {
  it('reads the reference subtitle', () => {
    expect(formatMatchEndPosition(2, 4, false)).toBe('Quedaste 2º de 4 jugadores');
  });

  it('marks a shared place', () => {
    expect(formatMatchEndPosition(1, 4, true)).toBe('Quedaste 1º de 4 jugadores (empate)');
  });

  it('uses the singular for a single player', () => {
    expect(formatMatchEndPosition(1, 1, false)).toBe('Quedaste 1º de 1 jugador');
  });
});

describe('progress lines', () => {
  it('reads "22 de 25 pulsos" and the next aura', () => {
    expect(formatProgressLines(1, 22, 25, false)).toEqual({
      kind: 'progress',
      count: '22',
      rest: 'de 25 pulsos',
      caption: 'para tu 2ª aura',
    });
  });

  it('becomes the completion message after an aura close', () => {
    expect(formatProgressLines(2, 4, 25, true)).toEqual({
      kind: 'completed',
      title: 'Completaste tu 2ª aura',
      caption: 'Seguís desde 4 de 25 pulsos',
    });
  });

  it('says 0 only when there is no rest', () => {
    expect(formatProgressLines(3, 0, 25, true)).toMatchObject({ caption: 'Seguís desde 0 de 25 pulsos' });
  });
});

describe('result block', () => {
  it('starts at a neutral 0, never +0 or -0', () => {
    expect(formatResultBlock(6, 0, false)).toEqual({ label: 'Ganaste', value: '0', tone: 'neutral' });
    expect(formatResultBlock(-5, 0, false)).toEqual({ label: 'Perdiste', value: '0', tone: 'neutral' });
  });

  it('signs and colors the gain', () => {
    expect(formatResultBlock(6, 6, true)).toEqual({ label: 'Ganaste', value: '+6', tone: 'gain' });
  });

  it('signs and colors the loss', () => {
    expect(formatResultBlock(-50, -50, true)).toEqual({ label: 'Perdiste', value: '-50', tone: 'loss' });
  });

  it('ends a net of 0 in a neutral "Sin cambios"', () => {
    expect(formatResultBlock(0, 0, false)).toEqual({ label: null, value: '0', tone: 'neutral' });
    expect(formatResultBlock(0, 0, true)).toEqual({ label: null, value: 'Sin cambios', tone: 'neutral' });
  });
});

describe('accessibility', () => {
  it('labels the ring like the DS', () => {
    expect(formatRingLabel(1, 22, 25)).toBe('Tu aura: 1, 22 de 25 pulsos');
  });

  it('labels the block in words, singular included', () => {
    expect(formatResultBlockLabel(6)).toBe('Ganaste 6 pulsos');
    expect(formatResultBlockLabel(-1)).toBe('Perdiste 1 pulso');
    expect(formatResultBlockLabel(0)).toBe('Sin cambios en tus pulsos');
  });

  it('announces the reference result', () => {
    expect(formatMatchEndAnnouncement(6, { aura: 1, progress: 22 }, 25)).toBe(
      'Ganaste 6 pulsos. Ahora tenés 1 aura y 22 de 25 pulsos.',
    );
  });

  it('announces a loss with plural auras', () => {
    expect(formatMatchEndAnnouncement(-5, { aura: 2, progress: 1 }, 25)).toBe(
      'Perdiste 5 pulsos. Ahora tenés 2 auras y 1 de 25 pulsos.',
    );
  });

  it('announces no change', () => {
    expect(formatMatchEndAnnouncement(0, { aura: 1, progress: 16 }, 25)).toBe(
      'Sin cambios en tus pulsos. Ahora tenés 1 aura y 16 de 25 pulsos.',
    );
  });
});

describe('winner (H20)', () => {
  it('names the winner only when it was not this player', () => {
    expect(formatWinners(['Sofía'], false)).toBe('Ganó Sofía');
    expect(formatWinners([], true)).toBeNull();
    expect(formatWinners(['Sofía'], true)).toBeNull();
  });

  it('joins several winners', () => {
    expect(formatWinners(['Sofía', 'Martín'], false)).toBe('Ganaron Sofía y Martín');
    expect(formatWinners(['Sofía', 'Martín', 'Lucía'], false)).toBe('Ganaron Sofía, Martín y Lucía');
  });
});

describe('prize (H20)', () => {
  it('shows the whole prize', () => {
    expect(formatPrize({ amount: 150, splitAmong: 1 })).toEqual({
      amount: '+150 pulsos',
      split: null,
      accessibilityLabel: 'Premio: más 150 pulsos',
    });
  });

  it('shows the split prize like the PO format', () => {
    expect(formatPrize({ amount: 37, splitAmong: 4 })).toEqual({
      amount: '+37 pulsos',
      split: '· Premio dividido entre 4',
      accessibilityLabel: 'Premio dividido entre 4: más 37 pulsos',
    });
  });

  it('adds the prize to the single announcement', () => {
    const after = { aura: 7, progress: 22 };
    expect(formatMatchEndAnnouncement(6, after, 25, { amount: 150, splitAmong: 1 })).toBe(
      'Ganaste 6 pulsos y un premio de 150 pulsos. Ahora tenés 7 auras y 22 de 25 pulsos.',
    );
    expect(formatMatchEndAnnouncement(-3, after, 25, { amount: 150, splitAmong: 1 })).toBe(
      'Perdiste 3 pulsos y ganaste un premio de 150 pulsos. Ahora tenés 7 auras y 22 de 25 pulsos.',
    );
    expect(formatMatchEndAnnouncement(0, after, 25, { amount: 37, splitAmong: 4 })).toBe(
      'Ganaste un premio dividido de 37 pulsos. Ahora tenés 7 auras y 22 de 25 pulsos.',
    );
  });
});

describe('achievements (H20)', () => {
  const ALL = {
    bestDay: { day: 3, net: 22 },
    biggestRisk: { amount: 15 },
    correctAnswers: { correct: 24, total: 35 },
  };

  it('lists the three achievements with their spoken labels', () => {
    expect(formatAchievementRows(ALL)).toEqual([
      {
        key: 'best-day',
        label: 'Mejor día',
        note: 'Día 3',
        value: '+22 pulsos',
        tone: 'gain',
        accessibilityLabel: 'Mejor día, día 3, más 22 pulsos',
      },
      {
        key: 'biggest-risk',
        label: 'Tu mayor riesgo',
        note: null,
        value: '15 pulsos',
        tone: 'plain',
        accessibilityLabel: 'Tu mayor riesgo, 15 pulsos',
      },
      {
        key: 'correct-answers',
        label: 'Aciertos',
        note: null,
        value: '24 de 35',
        tone: 'plain',
        accessibilityLabel: 'Aciertos, 24 de 35',
      },
    ]);
  });

  it('shows a best day of 0 neutral and a negative one signed', () => {
    const none = { biggestRisk: null, correctAnswers: null };
    expect(formatAchievementRows({ ...none, bestDay: { day: 2, net: 0 } })[0]).toMatchObject({
      value: '0 pulsos',
      tone: 'neutral',
    });
    expect(formatAchievementRows({ ...none, bestDay: { day: 1, net: -3 } })[0]).toMatchObject({
      value: '-3 pulsos',
      tone: 'loss',
    });
  });

  it('uses the singular and leaves missing achievements out', () => {
    const rows = formatAchievementRows({ bestDay: null, biggestRisk: { amount: 1 }, correctAnswers: null });
    expect(rows).toHaveLength(1);
    expect(rows[0].value).toBe('1 pulso');
    expect(formatAchievementRows({ bestDay: null, biggestRisk: null, correctAnswers: null })).toEqual([]);
  });

  it('never names the stake as a bet or coins', () => {
    expect(JSON.stringify(formatAchievementRows(ALL))).not.toMatch(/apuest|monedas/i);
  });
});
