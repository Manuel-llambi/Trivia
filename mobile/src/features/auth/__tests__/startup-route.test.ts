import { describe, expect, it, jest } from '@jest/globals';

import { createMockSessionSource } from '../mock-session-source';
import { getPendingCode, type PendingCode } from '../pending-code';
import type { PendingCodeStore } from '../pending-code-store';
import { isSessionClosedError, SessionClosedError, sessionClosedSignInHref } from '../session-closed';
import { parseStoredSession, serializeStoredSession, type SessionStore, type StoredSession } from '../session-store';
import { decideStartupRoute, signedOutHref } from '../startup-route';

// The mock session source imports the AsyncStorage adapters (hoisted by jest); the tests pass
// in-memory stores.
jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

const NOW = 1_000_000;
const session: StoredSession = { email: 'ya@mail.com' };
const pending: PendingCode = {
  email: 'lucho@mail.com',
  flow: 'sign-up',
  nickname: 'Lucho',
  sentAt: NOW - 60_000,
  expiresAt: NOW + 540_000,
  resendAvailableAt: NOW,
  attemptsLeft: null,
};

describe('decideStartupRoute (H13)', () => {
  it('opens the home with a stored session, even with a pending code', () => {
    expect(decideStartupRoute({ session, pending, now: NOW })).toEqual({ kind: 'home', session });
  });

  it('resumes Código while the server expiry has not passed', () => {
    expect(decideStartupRoute({ session: null, pending, now: NOW })).toEqual({ kind: 'code', pending });
  });

  it('resumes Código in D2 when the server reported no attempts left', () => {
    const exhausted = { ...pending, attemptsLeft: 0 };
    expect(decideStartupRoute({ session: null, pending: exhausted, now: NOW })).toEqual({ kind: 'code', pending: exhausted });
  });

  it('opens Entrada once the code expired (at the exact expiry too)', () => {
    expect(decideStartupRoute({ session: null, pending, now: pending.expiresAt })).toEqual({ kind: 'welcome' });
    expect(decideStartupRoute({ session: null, pending, now: pending.expiresAt + 1 })).toEqual({ kind: 'welcome' });
  });

  it('opens Entrada with nothing stored (fresh install)', () => {
    expect(decideStartupRoute({ session: null, pending: null, now: NOW })).toEqual({ kind: 'welcome' });
  });
});

describe('signedOutHref (H13)', () => {
  it('sends the game screens to Entrada by default', () => {
    expect(signedOutHref({ kind: 'welcome' })).toEqual({ pathname: '/welcome' });
  });

  it('sends them to the resumed Código with its stored values', () => {
    expect(signedOutHref({ kind: 'code', pending: { ...pending, attemptsLeft: 0 } })).toEqual({
      pathname: '/code',
      params: {
        email: 'lucho@mail.com',
        flow: 'sign-up',
        resendAvailableAt: String(NOW),
        expiresAt: String(NOW + 540_000),
        attemptsLeft: '0',
      },
    });
  });

  it('sends them to Iniciar sesión with the notice after the server closed the session', () => {
    expect(signedOutHref({ kind: 'session-closed', email: 'ya@mail.com' })).toEqual({
      pathname: '/sign-in',
      params: { email: 'ya@mail.com', reason: 'session-closed' },
    });
  });
});

describe('session closed (H13)', () => {
  it('only the explicit server answer counts as a closed session', () => {
    expect(isSessionClosedError(new SessionClosedError())).toBe(true);
    expect(isSessionClosedError(new Error('no connection'))).toBe(false);
    expect(isSessionClosedError(undefined)).toBe(false);
  });

  it('shows the notice with an empty Mail when the app kept no mail (punto 12)', () => {
    expect(sessionClosedSignInHref(null)).toEqual({ pathname: '/sign-in', params: { reason: 'session-closed' } });
  });
});

describe('stored session (H13)', () => {
  it('reads back what it stored', () => {
    expect(parseStoredSession(serializeStoredSession(session))).toEqual(session);
  });

  it('reads missing, broken or unknown data as no session', () => {
    expect(parseStoredSession(null)).toBeNull();
    expect(parseStoredSession('{')).toBeNull();
    expect(parseStoredSession(JSON.stringify({ email: 'ya@mail.com' }))).toBeNull();
    expect(parseStoredSession(JSON.stringify({ v: 1, email: '' }))).toBeNull();
  });
});

describe('createMockSessionSource (H13)', () => {
  const memory = <T,>(value: T | null) => {
    let stored = value;
    return {
      read: () => stored,
      store: {
        load: () => Promise.resolve(stored),
        save: (next: T) => {
          stored = next;
          return Promise.resolve();
        },
        clear: () => {
          stored = null;
          return Promise.resolve();
        },
      },
    };
  };

  it("'stored' decides from the device and restores the pending code in memory", async () => {
    const sessions = memory<StoredSession>(null);
    const codes = memory<PendingCode>(pending);
    const source = createMockSessionSource({
      scenario: 'stored',
      sessionStore: sessions.store as SessionStore,
      pendingStore: codes.store as PendingCodeStore,
      now: () => NOW,
    });
    await expect(source.getStartupRoute()).resolves.toEqual({ kind: 'code', pending });
    expect(getPendingCode()).toEqual(pending);
  });

  it('keeps the session on sign-in and forgets it when the server closes it', async () => {
    const sessions = memory<StoredSession>(null);
    const source = createMockSessionSource({
      scenario: 'stored',
      sessionStore: sessions.store as SessionStore,
      pendingStore: memory<PendingCode>(null).store as PendingCodeStore,
      now: () => NOW,
    });
    await source.storeSession(session);
    await expect(source.getStartupRoute()).resolves.toEqual({ kind: 'home', session });
    await source.clearSession();
    await expect(source.getStartupRoute()).resolves.toEqual({ kind: 'welcome' });
  });

  it('forced scenarios ignore what is stored', async () => {
    const options = {
      sessionStore: memory<StoredSession>(session).store as SessionStore,
      pendingStore: memory<PendingCode>(null).store as PendingCodeStore,
      now: () => NOW,
    };
    await expect(createMockSessionSource({ ...options, scenario: 'signed-out' }).getStartupRoute()).resolves.toEqual({
      kind: 'welcome',
    });
    const exhausted = await createMockSessionSource({ ...options, scenario: 'pending-code-exhausted' }).getStartupRoute();
    expect(exhausted.kind === 'code' && exhausted.pending.attemptsLeft).toBe(0);
    await expect(
      createMockSessionSource({ ...options, scenario: 'pending-code-expired' }).getStartupRoute(),
    ).resolves.toEqual({ kind: 'welcome' });
  });
});
