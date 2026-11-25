import { describe, expect, it } from '@jest/globals';

import {
  formatMatchEndAnnouncement,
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
