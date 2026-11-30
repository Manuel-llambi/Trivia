import { beforeEach, describe, expect, it } from '@jest/globals';

import {
  clearPendingCode,
  formSendAction,
  getPendingCode,
  pendingAfterResend,
  setPendingCode,
  sharesPendingMail,
  type PendingCode,
} from '../pending-code';

const signUp: PendingCode = { email: 'lucho@mail.com', flow: 'sign-up', nickname: 'Lucho', resendAvailableAt: 60_000 };
const signIn: PendingCode = { email: 'ya@mail.com', flow: 'sign-in', nickname: null, resendAvailableAt: 60_000 };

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

describe('pendingAfterResend', () => {
  it('keeps mail, form and nickname with the new server wait', () => {
    const next = pendingAfterResend(signUp, { email: 'lucho@mail.com', flow: 'sign-up', resendAvailableAt: 200_000 });
    expect(next).toEqual({ ...signUp, resendAvailableAt: 200_000 });
  });

  it('starts a pending code of its own for another mail or nothing pending', () => {
    expect(pendingAfterResend(null, { email: 'Lucho@mail.com', flow: 'sign-up', resendAvailableAt: 5 })).toEqual({
      email: 'lucho@mail.com',
      flow: 'sign-up',
      nickname: null,
      resendAvailableAt: 5,
    });
    expect(pendingAfterResend(signIn, { email: 'otro@mail.com', flow: 'sign-in', resendAvailableAt: 5 }).email).toBe('otro@mail.com');
  });
});

describe('pending code store', () => {
  beforeEach(() => {
    clearPendingCode();
  });

  it('keeps the last pending code until it is cleared', () => {
    expect(getPendingCode()).toBeNull();
    setPendingCode(signIn);
    expect(getPendingCode()).toEqual(signIn);
    clearPendingCode();
    expect(getPendingCode()).toBeNull();
  });
});
