import { describe, expect, it } from '@jest/globals';

import {
  buildResultA11yLabel,
  cardShowsMissedSessionNotice,
  formatCountdown,
  FAST_MODE_LABEL,
  formatDay,
  formatNet,
  formatOrdinal,
  formatPlayerCount,
  formatStanding,
  MISSED_SESSION_MESSAGE,
} from '../match-card-format';

describe('formatCountdown', () => {
  it('formats the reference value as HH:MM:SS', () => {
    expect(formatCountdown((16 * 3600 + 20 * 60 + 23) * 1000)).toBe('16:20:23');
  });

  it('floors partial seconds', () => {
    expect(formatCountdown(59_999)).toBe('00:00:59');
  });

  it('pads single digits', () => {
    expect(formatCountdown((1 * 3600 + 2 * 60 + 3) * 1000)).toBe('01:02:03');
  });

  it('clamps at zero and never goes negative', () => {
    expect(formatCountdown(0)).toBe('00:00:00');
    expect(formatCountdown(-5000)).toBe('00:00:00');
  });

  it('keeps a full 24 h window', () => {
    expect(formatCountdown(24 * 3600 * 1000)).toBe('24:00:00');
  });
});

describe('formatOrdinal', () => {
  it('uses º, not the references typo "2o"', () => {
    expect(formatOrdinal(2)).toBe('2º');
    expect(formatOrdinal(1)).toBe('1º');
  });
});

describe('formatNet', () => {
  it('gain with sign in plural', () => {
    expect(formatNet(12, 'playable')).toEqual({ text: '+12 pulsos ganados', tone: 'gain' });
  });

  it('loss with sign in plural', () => {
    expect(formatNet(-8, 'playable')).toEqual({ text: '-8 pulsos perdidos', tone: 'loss' });
  });

  it('singular for 1', () => {
    expect(formatNet(1, 'playable')).toEqual({ text: '+1 pulso ganado', tone: 'gain' });
    expect(formatNet(-1, 'closed')).toEqual({ text: '-1 pulso perdido', tone: 'loss' });
  });

  it('zero is neutral, without sign or red', () => {
    expect(formatNet(0, 'playable')).toEqual({ text: 'sin cambios', tone: 'muted' });
  });

  it('out of the match reads "sin pulsos", neutral, whatever the net', () => {
    expect(formatNet(-50, 'out')).toEqual({ text: 'sin pulsos', tone: 'muted' });
  });
});

describe('formatStanding', () => {
  it('ranked and playing', () => {
    expect(formatStanding({ kind: 'ranked', position: 2 }, 'playable')).toBe('Vas 2º');
  });

  it('shared position keeps the same ordinal (ties resolved by the server)', () => {
    expect(formatStanding({ kind: 'ranked', position: 2 }, 'closed')).toBe('Vas 2º');
  });

  it('out of the match', () => {
    expect(formatStanding({ kind: 'ranked', position: 4 }, 'out')).toBe('Quedaste 4º');
  });

  it('everyone even at the start', () => {
    expect(formatStanding({ kind: 'all-even' }, 'playable')).toBe('Todos 0');
  });
});

describe('formatPlayerCount and formatDay', () => {
  it('player count with singular', () => {
    expect(formatPlayerCount(8)).toBe('8 jugadores');
    expect(formatPlayerCount(1)).toBe('1 jugador');
  });

  it('day of match', () => {
    expect(formatDay(3, 5)).toBe('Día 3 de 5');
    expect(formatDay(3, 5, false)).toBe('Día 3 de 5');
  });

  it('quick match: "Sesión N de 5" instead of the day (H23)', () => {
    expect(formatDay(4, 5, true)).toBe('Sesión 4 de 5');
  });

  it('quick match chip text, uppercased by the label style (H23)', () => {
    expect(FAST_MODE_LABEL).toBe('Modo rápido');
  });
});

describe('buildResultA11yLabel', () => {
  it('winning', () => {
    expect(buildResultA11yLabel(62, 12, { kind: 'ranked', position: 2 }, 'playable')).toBe(
      'Tu bolsa: 62 pulsos, ganaste 12 pulsos, vas 2º',
    );
  });

  it('losing', () => {
    expect(buildResultA11yLabel(42, -8, { kind: 'ranked', position: 2 }, 'playable')).toBe(
      'Tu bolsa: 42 pulsos, perdiste 8 pulsos, vas 2º',
    );
  });

  it('just started', () => {
    expect(buildResultA11yLabel(50, 0, { kind: 'all-even' }, 'playable')).toBe(
      'Tu bolsa: 50 pulsos, sin cambios, todos en 0',
    );
  });

  it('out of the match', () => {
    expect(buildResultA11yLabel(0, -50, { kind: 'ranked', position: 4 }, 'out')).toBe(
      'Tu bolsa: 0 pulsos, sin pulsos, quedaste 4º',
    );
  });

  it('singular', () => {
    expect(buildResultA11yLabel(1, 1, { kind: 'ranked', position: 1 }, 'playable')).toBe(
      'Tu bolsa: 1 pulso, ganaste 1 pulso, vas 1º',
    );
  });
});

describe('missed session notice (H22)', () => {
  it('uses the copy resolved by the PO (N5)', () => {
    expect(MISSED_SESSION_MESSAGE).toBe('Esta sesión cerró sin jugarse. No se movieron pulsos.');
  });

  it('shows only on a card the server reports closed', () => {
    expect(cardShowsMissedSessionNotice({ status: 'closed' })).toBe(true);
    expect(cardShowsMissedSessionNotice({ status: 'playable' })).toBe(false);
    // "Fuera de la partida" takes priority over "Cerrada" (N4).
    expect(cardShowsMissedSessionNotice({ status: 'out' })).toBe(false);
  });

  it('does not show when the session was started before the close (H16, like the Match detail)', () => {
    expect(cardShowsMissedSessionNotice({ status: 'closed', sessionStarted: true })).toBe(false);
  });

  it('keeps an untouched match net neutral, never red', () => {
    expect(formatNet(0, 'closed')).toEqual({ text: 'sin cambios', tone: 'muted' });
    expect(formatNet(12, 'closed')).toEqual({ text: '+12 pulsos ganados', tone: 'gain' });
  });
});
