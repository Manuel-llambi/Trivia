import { describe, expect, it, jest } from '@jest/globals';

import { createMockSignUpCodeSource, resolveMockSignUpCode } from '../mock-sign-up-code-source';
import {
  beginCodeRequest,
  CONNECTION_ERROR_MESSAGE,
  EMAIL_NOT_SENT_BODY,
  EMAIL_NOT_SENT_TITLE,
  failCodeRequest,
  initialCodeRequestState,
  NICKNAME_TAKEN_ERROR,
  resolveCodeRequest,
} from '../sign-up-code-request';

describe('code request transitions', () => {
  it('starts idle with no notice', () => {
    expect(initialCodeRequestState).toEqual({ sending: false, eventNotice: null });
  });

  it('sending removes the previous event notice', () => {
    expect(beginCodeRequest()).toEqual({ sending: true, eventNotice: null });
  });

  it('a sent code leaves for the code screen', () => {
    const result = resolveCodeRequest({ status: 'sent', email: 'a@b.co', sentAt: 1, expiresAt: 2, resendAvailableAt: 3 });
    expect(result).toEqual({ state: { sending: false, eventNotice: null }, outcome: 'code-sent' });
  });

  it('a mail with an account asks for A2 with no event notice', () => {
    expect(resolveCodeRequest({ status: 'email-has-account', email: 'a@b.co' })).toEqual({
      state: { sending: false, eventNotice: null },
      outcome: 'email-has-account',
    });
  });

  it('a taken nickname stays on the form with no event notice', () => {
    expect(resolveCodeRequest({ status: 'nickname-taken' })).toEqual({
      state: { sending: false, eventNotice: null },
      outcome: 'nickname-taken',
    });
  });

  it('a mail that could not be sent shows the red notice and re-enables the form', () => {
    expect(resolveCodeRequest({ status: 'email-not-sent' })).toEqual({
      state: { sending: false, eventNotice: 'email-not-sent' },
      outcome: 'stay',
    });
  });

  it('a connection failure shows the connection block', () => {
    expect(failCodeRequest()).toEqual({ sending: false, eventNotice: 'connection' });
  });

  it('uses the exact copy from the story', () => {
    expect(NICKNAME_TAKEN_ERROR).toBe('Ese apodo ya está en uso. Probá con otro.');
    expect(EMAIL_NOT_SENT_TITLE).toBe('No pudimos mandarte el código');
    expect(EMAIL_NOT_SENT_BODY).toBe('Probá de nuevo en unos minutos.');
    expect(CONNECTION_ERROR_MESSAGE).toBe('No pudimos conectarnos. Revisá tu conexión y probá de nuevo.');
  });
});

describe('resolveMockSignUpCode', () => {
  const data = {
    scenario: 'by-data' as const,
    existingEmails: ['ya@mail.com'],
    takenNicknames: ['Lucho'],
    now: 1_000,
  };

  it('sends the code with the server times', () => {
    expect(resolveMockSignUpCode({ nickname: 'Nuevo', email: 'nuevo@mail.com' }, data)).toEqual({
      status: 'sent',
      email: 'nuevo@mail.com',
      sentAt: 1_000,
      expiresAt: 1_000 + 10 * 60 * 1000,
      resendAvailableAt: 1_000 + 60 * 1000,
    });
  });

  it('treats the nickname as taken ignoring case', () => {
    expect(resolveMockSignUpCode({ nickname: 'lUCHO', email: 'nuevo@mail.com' }, data)).toEqual({ status: 'nickname-taken' });
  });

  it('answers A2 before a taken nickname', () => {
    expect(resolveMockSignUpCode({ nickname: 'Lucho', email: 'ya@mail.com' }, data)).toEqual({
      status: 'email-has-account',
      email: 'ya@mail.com',
    });
  });

  it('fails to send the mail in the email-not-sent scenario', () => {
    expect(
      resolveMockSignUpCode({ nickname: 'Nuevo', email: 'nuevo@mail.com' }, { ...data, scenario: 'email-not-sent' }),
    ).toEqual({ status: 'email-not-sent' });
  });
});

describe('createMockSignUpCodeSource', () => {
  it('fails the first N sends with a connection error, then answers', async () => {
    jest.useFakeTimers();
    const source = createMockSignUpCodeSource({ delayMs: 10, failFirstAttempts: 1, existingEmails: [], takenNicknames: [] });
    const request = { nickname: 'Nuevo', email: 'nuevo@mail.com' };

    const first = source.requestSignUpCode(request);
    jest.advanceTimersByTime(10);
    await expect(first).rejects.toThrow();

    const second = source.requestSignUpCode(request);
    jest.advanceTimersByTime(10);
    await expect(second).resolves.toMatchObject({ status: 'sent', email: 'nuevo@mail.com' });
    jest.useRealTimers();
  });

  it('reports each mailed code, and only those (H11)', async () => {
    jest.useFakeTimers();
    const onCodeIssued = jest.fn();
    const source = createMockSignUpCodeSource({ delayMs: 10, existingEmails: ['ya@mail.com'], takenNicknames: [], onCodeIssued });

    const sent = source.requestSignUpCode({ nickname: 'Nuevo', email: 'nuevo@mail.com' });
    jest.advanceTimersByTime(10);
    await expect(sent).resolves.toMatchObject({ status: 'sent' });
    expect(onCodeIssued).toHaveBeenCalledTimes(1);

    const hasAccount = source.requestSignUpCode({ nickname: 'Nuevo', email: 'ya@mail.com' });
    jest.advanceTimersByTime(10);
    await expect(hasAccount).resolves.toMatchObject({ status: 'email-has-account' });
    expect(onCodeIssued).toHaveBeenCalledTimes(1);
    jest.useRealTimers();
  });
});
