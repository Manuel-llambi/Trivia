import { describe, expect, it } from '@jest/globals';

import type { AtLeastTier } from '../../topic-stakes/topic-stakes-source';
import { createMockSessionStartSource } from '../mock-session-start-source';
import {
  areStakesLocked,
  AUTO_RETRIES,
  buildStakesPayload,
  CONNECTION_ERROR_MESSAGE,
  getStartErrorBlock,
  isPlayDisabled,
  runWithRetries,
  SESSION_CLOSED_MESSAGE,
  showsPlayButton,
} from '../session-start';
import type { StartSessionRequest } from '../session-start-source';

const TIERS: AtLeastTier[] = [
  { threshold: 4, multiplier: 130 },
  { threshold: 5, multiplier: 200 },
  { threshold: 6, multiplier: 400 },
  { threshold: 7, multiplier: 800 },
];

describe('buildStakesPayload', () => {
  it('sends nothing at stake when no amount was kept', () => {
    expect(buildStakesPayload({ 'win-session': 0, 'at-least': 0 }, null, TIERS)).toEqual({
      winSession: 0,
      atLeast: null,
    });
  });

  it('sends both kept amounts and the kept threshold', () => {
    expect(buildStakesPayload({ 'win-session': 5, 'at-least': 5 }, 6, TIERS)).toEqual({
      winSession: 5,
      atLeast: { threshold: 6, amount: 5 },
    });
  });

  it('uses the lowest configured threshold when none was picked', () => {
    expect(buildStakesPayload({ 'win-session': 0, 'at-least': 10 }, null, TIERS).atLeast).toEqual({
      threshold: 4,
      amount: 10,
    });
  });

  it('does not send a threshold with 0 at stake', () => {
    expect(buildStakesPayload({ 'win-session': 1, 'at-least': 0 }, 7, TIERS).atLeast).toBeNull();
  });

  it('falls back to the default when the kept threshold is no longer offered', () => {
    const tiers = TIERS.filter((t) => t.threshold !== 6);
    expect(buildStakesPayload({ 'win-session': 0, 'at-least': 1 }, 6, tiers).atLeast?.threshold).toBe(4);
  });
});

describe('runWithRetries', () => {
  it('retries twice by default before failing', async () => {
    let calls = 0;
    const task = () => {
      calls += 1;
      return Promise.reject(new Error(`fail ${calls}`));
    };
    await expect(runWithRetries(task)).rejects.toThrow('fail 3');
    expect(AUTO_RETRIES).toBe(2);
    expect(calls).toBe(3);
  });

  it('stops at the first success', async () => {
    let calls = 0;
    const task = () => {
      calls += 1;
      return calls < 3 ? Promise.reject(new Error('fail')) : Promise.resolve('ok');
    };
    await expect(runWithRetries(task)).resolves.toBe('ok');
    expect(calls).toBe(3);
  });
});

describe('button and cards state', () => {
  it('disables "Jugar la sesión" while the stakes load or fail', () => {
    expect(isPlayDisabled('loading', 'idle')).toBe(true);
    expect(isPlayDisabled('error', 'idle')).toBe(true);
    expect(isPlayDisabled('idle', 'idle')).toBe(true);
    expect(isPlayDisabled('ready', 'idle')).toBe(false);
  });

  it('disables it while sending, after the answer and while the error block shows', () => {
    expect(isPlayDisabled('ready', 'sending')).toBe(true);
    expect(isPlayDisabled('ready', 'started')).toBe(true);
    expect(isPlayDisabled('ready', 'closed')).toBe(true);
    expect(isPlayDisabled('ready', 'error')).toBe(true);
    expect(isPlayDisabled('ready', 'rejected')).toBe(true);
  });

  it('locks the cards while sending and once settled, not after a failure', () => {
    expect(areStakesLocked('sending')).toBe(true);
    expect(areStakesLocked('started')).toBe(true);
    expect(areStakesLocked('closed')).toBe(true);
    expect(areStakesLocked('idle')).toBe(false);
    expect(areStakesLocked('error')).toBe(false);
    expect(areStakesLocked('rejected')).toBe(false);
  });

  it('hides the main button only when the window closed', () => {
    expect(showsPlayButton('closed')).toBe(false);
    expect(showsPlayButton('error')).toBe(true);
  });
});

describe('getStartErrorBlock', () => {
  it('shows the connection block with "Reintentar" after the retries fail or a rejection', () => {
    expect(getStartErrorBlock('error')).toEqual({
      message: CONNECTION_ERROR_MESSAGE,
      action: 'retry',
      actionLabel: 'Reintentar',
    });
    expect(getStartErrorBlock('rejected')?.action).toBe('retry');
  });

  it('shows the closed session block with "Volver a la partida" (R6)', () => {
    expect(getStartErrorBlock('closed')).toEqual({
      message: SESSION_CLOSED_MESSAGE,
      action: 'back-to-match',
      actionLabel: 'Volver a la partida',
    });
    expect(SESSION_CLOSED_MESSAGE).toBe('Esta sesión ya cerró. No se movieron pulsos.');
  });

  it('shows nothing otherwise', () => {
    expect(getStartErrorBlock('idle')).toBeNull();
    expect(getStartErrorBlock('sending')).toBeNull();
    expect(getStartErrorBlock('started')).toBeNull();
  });
});

describe('mock session start source', () => {
  const request = (requestId: string, winSession = 5): StartSessionRequest => ({
    matchId: 'm1',
    requestId,
    stakes: { winSession, atLeast: { threshold: 6, amount: 5 } },
  });

  it('answers the same request id with the first result (no double reserve)', async () => {
    const source = createMockSessionStartSource({ scenario: 'insufficient-pulsos', delayMs: 0, bag: 20 });
    const first = await source.startSession(request('a'));
    const again = await source.startSession(request('a'));
    expect(first).toEqual({ status: 'insufficient-pulsos', matchId: 'm1', availablePulsos: 20 });
    expect(again).toEqual(first);
    // A new key after the rejection opens the session with the amounts within the bag.
    expect(await source.startSession(request('b'))).toMatchObject({ status: 'started', reservedPulsos: 10 });
  });

  it('rejects when the window closed', async () => {
    const source = createMockSessionStartSource({ scenario: 'window-closed', delayMs: 0 });
    expect(await source.startSession(request('a'))).toEqual({ status: 'window-closed', matchId: 'm1' });
  });

  it('fails the first sends as network errors', async () => {
    const source = createMockSessionStartSource({ delayMs: 0, failFirstAttempts: 2 });
    await expect(runWithRetries(() => source.startSession(request('a')))).resolves.toMatchObject({
      status: 'started',
    });
  });
});
