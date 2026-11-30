import { describe, expect, it, jest } from '@jest/globals';

import { createMockSignInCodeSource, resolveMockSignInCode } from '../mock-sign-in-code-source';
import { resolveSignInCodeRequest } from '../sign-in-code-request';
import {
  CREATE_ACCOUNT_LABEL,
  NO_ACCOUNT_NOTICE,
  parseSignInParams,
  SESSION_CLOSED_NOTICE,
  SESSION_CLOSED_REASON,
  showNoAccount,
  SIGN_IN_INFO,
  signInStatusNotice,
  updateNoAccount,
  validateSignInEmail,
} from '../sign-in-form';
import { EMAIL_ERROR } from '../sign-up-form';

describe('sign-in mail validation', () => {
  it('rejects an empty mail with the format error', () => {
    expect(validateSignInEmail('')).toEqual({ valid: false, error: EMAIL_ERROR });
  });

  it.each(['lucho@', 'luchomail.com', 'lu cho@mail.com', 'lucho@mail'])('rejects %p', (email) => {
    expect(validateSignInEmail(email)).toEqual({ valid: false, error: EMAIL_ERROR });
  });

  it('normalizes spaces and capitals before sending, so it finds the same account', () => {
    expect(validateSignInEmail('  YA@Mail.com ')).toEqual({ valid: true, email: 'ya@mail.com' });
  });

  it('uses the texts of the story', () => {
    expect(EMAIL_ERROR).toBe('Revisá el mail, por ejemplo vos@mail.com.');
    expect(SIGN_IN_INFO).toBe('Tus partidas y tus pulsos siguen donde los dejaste.');
    expect(SESSION_CLOSED_NOTICE).toBe('Tu sesión se cerró. Entrá de nuevo con tu mail.');
  });
});

describe('sign-in arrival params', () => {
  it('starts empty with the informative block when nothing is passed', () => {
    expect(parseSignInParams({})).toEqual({ initialEmail: '', sessionClosed: false });
  });

  it('prefills the mail from A2', () => {
    expect(parseSignInParams({ email: 'ya@mail.com' })).toEqual({ initialEmail: 'ya@mail.com', sessionClosed: false });
  });

  it('flags a closed session (H13)', () => {
    expect(parseSignInParams({ email: 'ya@mail.com', reason: SESSION_CLOSED_REASON })).toEqual({
      initialEmail: 'ya@mail.com',
      sessionClosed: true,
    });
  });

  it('ignores repeated or unknown params', () => {
    expect(parseSignInParams({ email: ['a@b.co', 'c@d.co'], reason: 'other' })).toEqual({
      initialEmail: '',
      sessionClosed: false,
    });
  });
});

describe('sign-in status slot', () => {
  it('shows the informative block by default', () => {
    expect(signInStatusNotice({ sessionClosed: false })).toBe('info');
  });

  it('replaces it with the closed-session notice', () => {
    expect(signInStatusNotice({ sessionClosed: true })).toBe('session-closed');
  });

  it('B2 replaces the informative block and the closed-session notice', () => {
    expect(signInStatusNotice({ sessionClosed: false, noAccount: 'nuevo@mail.com' })).toBe('no-account');
    expect(signInStatusNotice({ sessionClosed: true, noAccount: 'nuevo@mail.com' })).toBe('no-account');
  });

  it('when B2 leaves, the slot goes back to what it showed before (PO)', () => {
    expect(signInStatusNotice({ sessionClosed: false, noAccount: null })).toBe('info');
    expect(signInStatusNotice({ sessionClosed: true, noAccount: null })).toBe('session-closed');
  });
});

describe('sign-in B2 (no account)', () => {
  it('uses the texts of the story', () => {
    expect(NO_ACCOUNT_NOTICE).toBe('No encontramos una cuenta con este mail.');
    expect(CREATE_ACCOUNT_LABEL).toBe('Crear cuenta');
  });

  it('remembers the normalized mail that triggered it', () => {
    expect(showNoAccount(' Nuevo@Mail.com ')).toBe('nuevo@mail.com');
  });

  it('stays while only spaces or capitals change', () => {
    const notice = showNoAccount('nuevo@mail.com');
    expect(updateNoAccount(notice, ' NUEVO@mail.com ')).toBe('nuevo@mail.com');
  });

  it('leaves when a letter is added or removed', () => {
    const notice = showNoAccount('nuevo@mail.com');
    expect(updateNoAccount(notice, 'nuevo@mail.coma')).toBeNull();
    expect(updateNoAccount(notice, 'nuevo@mail.co')).toBeNull();
  });

  it('does not come back by itself when the same mail is typed again', () => {
    const left = updateNoAccount(showNoAccount('nuevo@mail.com'), 'nuevo@mail.co');
    expect(updateNoAccount(left, 'nuevo@mail.com')).toBeNull();
  });
});

describe('sign-in code request transitions', () => {
  it('a sent code leaves for the code screen', () => {
    const result = resolveSignInCodeRequest({ status: 'sent', email: 'a@b.co', sentAt: 1, expiresAt: 2, resendAvailableAt: 3 });
    expect(result).toEqual({ state: { sending: false, eventNotice: null }, outcome: 'code-sent' });
  });

  it('no account asks for B2 with no event notice', () => {
    expect(resolveSignInCodeRequest({ status: 'no-account', email: 'a@b.co' })).toEqual({
      state: { sending: false, eventNotice: null },
      outcome: 'no-account',
    });
  });

  it('a mail that could not be sent stays with the red notice', () => {
    expect(resolveSignInCodeRequest({ status: 'email-not-sent' })).toEqual({
      state: { sending: false, eventNotice: 'email-not-sent' },
      outcome: 'stay',
    });
  });
});

describe('mock sign-in server', () => {
  const data = { scenario: 'by-data' as const, existingEmails: ['ya@mail.com'], now: 1000 };

  it('sends the code to a mail with an account, echoing expiry and resend wait', () => {
    expect(resolveMockSignInCode({ email: 'ya@mail.com' }, data)).toEqual({
      status: 'sent',
      email: 'ya@mail.com',
      sentAt: 1000,
      expiresAt: 1000 + 10 * 60 * 1000,
      resendAvailableAt: 1000 + 60 * 1000,
    });
  });

  it('answers no account for an unknown mail', () => {
    expect(resolveMockSignInCode({ email: 'nuevo@mail.com' }, data)).toEqual({ status: 'no-account', email: 'nuevo@mail.com' });
  });

  it('checks the account before the mail service', () => {
    const failing = { ...data, scenario: 'email-not-sent' as const };
    expect(resolveMockSignInCode({ email: 'nuevo@mail.com' }, failing).status).toBe('no-account');
    expect(resolveMockSignInCode({ email: 'ya@mail.com' }, failing)).toEqual({ status: 'email-not-sent' });
  });

  it('fails only the first attempts with a connection error', async () => {
    jest.useFakeTimers();
    const source = createMockSignInCodeSource({ delayMs: 10, failFirstAttempts: 1, existingEmails: ['ya@mail.com'] });
    const first = source.requestSignInCode({ email: 'ya@mail.com' });
    jest.advanceTimersByTime(10);
    await expect(first).rejects.toThrow();
    const second = source.requestSignInCode({ email: 'ya@mail.com' });
    jest.advanceTimersByTime(10);
    await expect(second).resolves.toMatchObject({ status: 'sent' });
    jest.useRealTimers();
  });

  it('reports each mailed code, and only those (H11)', async () => {
    jest.useFakeTimers();
    const onCodeIssued = jest.fn();
    const source = createMockSignInCodeSource({ delayMs: 10, existingEmails: ['ya@mail.com'], onCodeIssued });

    const sent = source.requestSignInCode({ email: 'ya@mail.com' });
    jest.advanceTimersByTime(10);
    await expect(sent).resolves.toMatchObject({ status: 'sent' });
    expect(onCodeIssued).toHaveBeenCalledTimes(1);

    const noAccount = source.requestSignInCode({ email: 'nuevo@mail.com' });
    jest.advanceTimersByTime(10);
    await expect(noAccount).resolves.toMatchObject({ status: 'no-account' });
    expect(onCodeIssued).toHaveBeenCalledTimes(1);
    jest.useRealTimers();
  });
});
