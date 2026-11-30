import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';

import {
  clearPendingCode,
  connectPendingCodeStore,
  formSendAction,
  getPendingCode,
  parsePendingCode,
  pendingAfterResend,
  pendingAfterSend,
  pendingAfterVerify,
  restorePendingCode,
  serializePendingCode,
  setPendingCode,
  sharesPendingMail,
  type PendingCode,
} from '../pending-code';
import type { PendingCodeStore } from '../pending-code-store';

const times = { sentAt: 0, expiresAt: 600_000, resendAvailableAt: 60_000 };
const signUp: PendingCode = { email: 'lucho@mail.com', flow: 'sign-up', nickname: 'Lucho', ...times, attemptsLeft: null };
const signIn: PendingCode = { email: 'ya@mail.com', flow: 'sign-in', nickname: null, ...times, attemptsLeft: null };

describe('sharesPendingMail', () => {
  it('compares the mail normalized and the form', () => {
    expect(sharesPendingMail(signUp, 'sign-up', ' Lucho@Mail.com ')).toBe(true);
    expect(sharesPendingMail(signUp, 'sign-up', 'otro@mail.com')).toBe(false);
    expect(sharesPendingMail(signUp, 'sign-in', 'lucho@mail.com')).toBe(false);
    expect(sharesPendingMail(null, 'sign-up', 'lucho@mail.com')).toBe(false);
  });
});

describe('formSendAction (H11)', () => {
  it('asks a new code when nothing is pending', () => {
    expect(formSendAction(null, { flow: 'sign-in', email: 'ya@mail.com', nickname: null }, 0)).toBe('request');
  });

  it('waits with the same mail while the server wait runs', () => {
    expect(formSendAction(signIn, { flow: 'sign-in', email: 'ya@mail.com', nickname: null }, 59_999)).toBe('wait');
  });

  it('waits even when the mail only differs in capitals or spaces', () => {
    expect(formSendAction(signIn, { flow: 'sign-in', email: ' YA@mail.com', nickname: null }, 30_000)).toBe('wait');
  });

  it('resends the same mail once the wait is over', () => {
    expect(formSendAction(signIn, { flow: 'sign-in', email: 'ya@mail.com', nickname: null }, 60_000)).toBe('resend');
  });

  it('asks a new code for a changed mail, wait or not', () => {
    expect(formSendAction(signIn, { flow: 'sign-in', email: 'otro@mail.com', nickname: null }, 0)).toBe('request');
  });

  it('asks a new code from the other form', () => {
    expect(formSendAction(signUp, { flow: 'sign-in', email: 'lucho@mail.com', nickname: null }, 0)).toBe('request');
  });

  it('Crear cuenta: same mail and nickname is a resend after the wait', () => {
    expect(formSendAction(signUp, { flow: 'sign-up', email: 'lucho@mail.com', nickname: 'Lucho' }, 60_000)).toBe('resend');
  });

  it('Crear cuenta: a changed nickname still waits, then is a new request (PO, 30/11/2026)', () => {
    const attempt = { flow: 'sign-up' as const, email: 'lucho@mail.com', nickname: 'Luchito' };
    expect(formSendAction(signUp, attempt, 10_000)).toBe('wait');
    expect(formSendAction(signUp, attempt, 60_000)).toBe('request');
  });

  it('Crear cuenta: without a known nickname (resumed Código) it is a new request', () => {
    const resumed = { ...signUp, nickname: null };
    expect(formSendAction(resumed, { flow: 'sign-up', email: 'lucho@mail.com', nickname: 'Lucho' }, 60_000)).toBe('request');
  });
});

describe('pendingAfterSend (H13)', () => {
  it('keeps the normalized mail, form, nickname and server times, with no attempts known', () => {
    expect(pendingAfterSend({ email: ' Lucho@Mail.com', flow: 'sign-up', nickname: 'Lucho', ...times })).toEqual(signUp);
  });
});

describe('pendingAfterResend', () => {
  const resent = { sentAt: 100_000, expiresAt: 700_000, resendAvailableAt: 160_000 };

  it('keeps mail, form and nickname with the new server times', () => {
    const next = pendingAfterResend(signUp, { email: 'lucho@mail.com', flow: 'sign-up', ...resent });
    expect(next).toEqual({ ...signUp, ...resent });
  });

  it('starts the attempts again with the new code (H13)', () => {
    const next = pendingAfterResend({ ...signIn, attemptsLeft: 0 }, { email: 'ya@mail.com', flow: 'sign-in', ...resent });
    expect(next.attemptsLeft).toBeNull();
  });

  it('starts a pending code of its own for another mail or nothing pending', () => {
    expect(pendingAfterResend(null, { email: 'Lucho@mail.com', flow: 'sign-up', ...resent })).toEqual({
      email: 'lucho@mail.com',
      flow: 'sign-up',
      nickname: null,
      ...resent,
      attemptsLeft: null,
    });
    expect(pendingAfterResend(signIn, { email: 'otro@mail.com', flow: 'sign-in', ...resent }).email).toBe('otro@mail.com');
  });
});

describe('pendingAfterVerify (H13, PO punto 3)', () => {
  const request = { email: 'ya@mail.com', flow: 'sign-in' as const };

  it('keeps the attempts the server reported on a wrong code', () => {
    expect(pendingAfterVerify(signIn, request, { status: 'mismatch', attemptsLeft: 3 })).toEqual({ ...signIn, attemptsLeft: 3 });
  });

  it('keeps 0 attempts once exhausted (D2)', () => {
    expect(pendingAfterVerify(signIn, request, { status: 'attempts-exhausted' })).toEqual({ ...signIn, attemptsLeft: 0 });
  });

  it('leaves nothing pending once signed in', () => {
    expect(pendingAfterVerify(signIn, request, { status: 'signed-in' })).toBeNull();
  });

  it('keeps the pending code as it was when the server says it expired', () => {
    expect(pendingAfterVerify(signIn, request, { status: 'expired' })).toBe(signIn);
  });

  it('ignores an answer for another mail or form', () => {
    const answer = { status: 'mismatch' as const, attemptsLeft: 1 };
    expect(pendingAfterVerify(signIn, { email: 'otro@mail.com', flow: 'sign-in' }, answer)).toBe(signIn);
    expect(pendingAfterVerify(signIn, { email: 'ya@mail.com', flow: 'sign-up' }, answer)).toBe(signIn);
    expect(pendingAfterVerify(null, request, answer)).toBeNull();
  });
});

describe('serializePendingCode / parsePendingCode (H13)', () => {
  it('reads back what it stored', () => {
    const exhausted = { ...signUp, attemptsLeft: 0 };
    expect(parsePendingCode(serializePendingCode(exhausted))).toEqual(exhausted);
    expect(parsePendingCode(serializePendingCode(signIn))).toEqual(signIn);
  });

  it('reads missing, broken or unknown data as nothing pending', () => {
    expect(parsePendingCode(null)).toBeNull();
    expect(parsePendingCode('{not json')).toBeNull();
    expect(parsePendingCode('null')).toBeNull();
    expect(parsePendingCode(JSON.stringify({ ...signIn }))).toBeNull();
    expect(parsePendingCode(JSON.stringify({ v: 1, ...signIn, flow: 'other' }))).toBeNull();
    expect(parsePendingCode(JSON.stringify({ v: 1, ...signIn, expiresAt: 'soon' }))).toBeNull();
    expect(parsePendingCode(JSON.stringify({ v: 1, ...signIn, attemptsLeft: -1 }))).toBeNull();
  });
});

describe('pending code in memory and on the device', () => {
  const writes: (PendingCode | null)[] = [];
  const memoryStore: PendingCodeStore = {
    load: () => Promise.resolve(null),
    save: (pending) => {
      writes.push(pending);
      return Promise.resolve();
    },
    clear: () => {
      writes.push(null);
      return Promise.resolve();
    },
  };

  beforeEach(() => {
    connectPendingCodeStore(null);
    clearPendingCode();
    writes.length = 0;
  });

  afterEach(() => {
    connectPendingCodeStore(null);
  });

  it('keeps the last pending code until it is cleared', () => {
    expect(getPendingCode()).toBeNull();
    setPendingCode(signIn);
    expect(getPendingCode()).toEqual(signIn);
    clearPendingCode();
    expect(getPendingCode()).toBeNull();
  });

  it('writes each change through to the connected store', () => {
    connectPendingCodeStore(memoryStore);
    setPendingCode(signIn);
    clearPendingCode();
    expect(writes).toEqual([signIn, null]);
  });

  it('restores the stored code without writing it back', () => {
    connectPendingCodeStore(memoryStore);
    restorePendingCode(signUp);
    expect(getPendingCode()).toEqual(signUp);
    expect(writes).toEqual([]);
  });
});
