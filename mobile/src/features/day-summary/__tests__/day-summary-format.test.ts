import { describe, expect, it } from '@jest/globals';

import {
  buildAtLeastRow,
  buildSummaryRows,
  buildWinSessionRow,
  formatCorrectToday,
  formatRowNet,
  getSummaryAction,
  RESULTS_PENDING_MESSAGE,
  showsFinalDayNotice,
} from '../day-summary-format';
import type { DaySummary } from '../day-summary-source';
import { createMockDaySummarySource } from '../mock-day-summary-source';

const summary = (overrides: Partial<DaySummary> = {}): DaySummary => ({
  sessionId: 's1',
  matchId: 'm1',
  matchTitle: 'Trivia de los viernes',
  day: 3,
  totalDays: 5,
  isFinalDay: false,
  mode: 'normal',
  correctAnswers: 5,
  questionCount: 7,
  atLeast: { threshold: 5, questionCount: 7, reached: true, net: 5 },
  winSession: { status: 'pending' },
  dayNet: 9,
  bag: 113,
  myPosition: 2,
  matchNet: 33,
  ranking: [],
  ...overrides,
});

describe('formatCorrectToday', () => {
  it('reads "N de 7"', () => {
    expect(formatCorrectToday(5, 7)).toBe('5 de 7');
    expect(formatCorrectToday(0, 7)).toBe('0 de 7');
  });
});

describe('formatRowNet', () => {
  it('signs and colors gains and losses, with singular', () => {
    expect(formatRowNet(9)).toEqual({ text: '+9 pulsos', tone: 'gain', accessibilityLabel: 'más 9 pulsos' });
    expect(formatRowNet(-1)).toEqual({ text: '-1 pulso', tone: 'loss', accessibilityLabel: 'menos 1 pulso' });
  });

  it('shows zero muted, without sign or red', () => {
    expect(formatRowNet(0)).toEqual({ text: '0 pulsos', tone: 'muted', accessibilityLabel: '0 pulsos' });
  });
});

describe('buildAtLeastRow', () => {
  it('reached: label, note and the gain', () => {
    const row = buildAtLeastRow({ threshold: 5, questionCount: 7, reached: true, net: 5 });
    expect(row.label).toBe('Acertar al menos 5 de las 7');
    expect(row.note).toBe('Acertaste al menos 5 de las 7');
    expect(row.value).toMatchObject({ text: '+5 pulsos', tone: 'gain' });
    expect(row.accessibilityLabel).toBe('Acertar al menos 5 de las 7, Acertaste al menos 5 de las 7, más 5 pulsos');
  });

  it('missed: no blame, the loss in danger', () => {
    const row = buildAtLeastRow({ threshold: 6, questionCount: 7, reached: false, net: -5 });
    expect(row.note).toBe('No llegaste a 6 de las 7');
    expect(row.value).toMatchObject({ text: '-5 pulsos', tone: 'loss' });
  });
});

describe('buildWinSessionRow', () => {
  it('pending: "Pendiente" muted with the N5 sentence', () => {
    const row = buildWinSessionRow({ status: 'pending' });
    expect(row.value).toEqual({ text: 'Pendiente', tone: 'muted', accessibilityLabel: 'Pendiente' });
    expect(row.note).toBe(RESULTS_PENDING_MESSAGE);
    expect(RESULTS_PENDING_MESSAGE).toBe('Los resultados salen cuando todos terminen.');
  });

  it('pending with the day 5 notice on screen: no repeated sentence', () => {
    expect(buildWinSessionRow({ status: 'pending' }, true).note).toBeUndefined();
  });

  it('won and lost show the settled net from the server', () => {
    expect(buildWinSessionRow({ status: 'won', net: 22 })).toMatchObject({
      note: 'Ganaste la sesión',
      value: { text: '+22 pulsos', tone: 'gain' },
    });
    expect(buildWinSessionRow({ status: 'lost', net: -5 })).toMatchObject({
      note: 'No ganaste la sesión',
      value: { text: '-5 pulsos', tone: 'loss' },
    });
  });

  it('refunded: fewer than 2 played, 0 pulsos neutral', () => {
    expect(buildWinSessionRow({ status: 'refunded' })).toMatchObject({
      note: 'Jugaron menos de 2 personas: te devolvimos lo que pusiste.',
      value: { text: '0 pulsos', tone: 'muted' },
    });
  });
});

describe('buildSummaryRows', () => {
  it('lists correct answers, both stakes, the day net and the bag, in order', () => {
    const rows = buildSummaryRows(summary());
    expect(rows.map((row) => row.key)).toEqual(['correct', 'at-least', 'win-session', 'day-net', 'bag']);
    expect(rows[0]).toMatchObject({ label: 'Aciertos de hoy', value: { text: '5 de 7', tone: 'plain' } });
    expect(rows[3]).toMatchObject({ label: 'Neto de hoy', value: { text: '+9 pulsos', tone: 'gain' } });
    expect(rows[4]).toMatchObject({ label: 'Tu bolsa', value: { text: '113 pulsos', tone: 'plain' } });
  });

  it('uses the day net as sent: never adds the pending reserve', () => {
    const rows = buildSummaryRows(summary({ dayNet: 4, winSession: { status: 'pending' } }));
    expect(rows.find((row) => row.key === 'day-net')?.value.text).toBe('+4 pulsos');
  });

  it('skips the stake rows the server does not send', () => {
    const rows = buildSummaryRows(summary({ atLeast: null, winSession: null }));
    expect(rows.map((row) => row.key)).toEqual(['correct', 'day-net', 'bag']);
  });

  it('on day 5 the pending row leaves the sentence to the notice', () => {
    const rows = buildSummaryRows(summary({ isFinalDay: true }));
    expect(rows.find((row) => row.key === 'win-session')?.note).toBeUndefined();
    expect(showsFinalDayNotice(summary({ isFinalDay: true }))).toBe(true);
    expect(showsFinalDayNotice(summary())).toBe(false);
  });

  it('singular bag', () => {
    expect(buildSummaryRows(summary({ bag: 1 })).at(-1)?.value.text).toBe('1 pulso');
  });
});

describe('getSummaryAction', () => {
  it('one brand action: "Ver partida" to the Match detail (N2)', () => {
    expect(getSummaryAction('normal')).toEqual({ label: 'Ver partida', target: 'match' });
  });

  it('quick mode: "Descubrir tema" to the next draw (H23)', () => {
    expect(getSummaryAction('quick')).toEqual({ label: 'Descubrir tema', target: 'topic' });
    expect(getSummaryAction('quick', false)).toEqual({ label: 'Descubrir tema', target: 'topic' });
  });

  it('quick mode after the last session: no next topic, "Ver partida" (H23, provisional)', () => {
    expect(getSummaryAction('quick', true)).toEqual({ label: 'Ver partida', target: 'match' });
    expect(getSummaryAction('normal', true)).toEqual({ label: 'Ver partida', target: 'match' });
  });
});

describe('mock day summary source', () => {
  it('echoes the session and reports the scenario values', async () => {
    const source = createMockDaySummarySource({ scenario: 'reference', delayMs: 0 });
    const result = await source.getDaySummary('session-x');
    expect(result).toMatchObject({ sessionId: 'session-x', correctAnswers: 5, dayNet: 9, winSession: { status: 'pending' } });
    expect(result.ranking.filter((entry) => entry.isMe)).toHaveLength(1);
  });

  it('fails the first attempts, then succeeds', async () => {
    const source = createMockDaySummarySource({ delayMs: 0, failFirstAttempts: 1 });
    await expect(source.getDaySummary('s1')).rejects.toThrow();
    await expect(source.getDaySummary('s1')).resolves.toMatchObject({ sessionId: 's1' });
  });
});
