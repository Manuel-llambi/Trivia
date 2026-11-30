import { describe, expect, it, jest } from '@jest/globals';

import { createMockResendCodeSource, resolveMockResendCode } from '../mock-resend-code-source';
import {
  beginResend,
  failResend,
  initialResendState,
  isConfirming,
  RESEND_CONFIRMATION_TEXT,
  resendLineText,
  resolveResend,
  visibleEventNotice,
} from '../resend-code';
import type { ResendCodeRequest } from '../resend-code-source';

const request: ResendCodeRequest = { email: 'lucho@mail.com', flow: 'sign-up' };
const sent = { status: 'sent' as const, email: 'lucho@mail.com', sentAt: 0, expiresAt: 600_000, resendAvailableAt: 60_000 };

describe('resend transitions', () => {
  it('starts sending and removes the previous notice', () => {
    expect(beginResend()).toEqual({ sending: true, eventNotice: null });
  });

  it('a sent code clears everything', () => {
    expect(resolveResend(sent)).toEqual(initialResendState);
  });

  it('a mail that could not be sent shows the red notice', () => {
    expect(resolveResend({ status: 'email-not-sent' })).toEqual({ sending: false, eventNotice: 'email-not-sent' });
  });

  it('a connection failure shows the connection block', () => {
    expect(failResend()).toEqual({ sending: false, eventNotice: 'connection' });
  });
});

describe('visibleEventNotice', () => {
  it('shows nothing without notices', () => {
    expect(visibleEventNotice(false, null)).toBeNull();
  });

  it('tells the verify and the resend connection errors apart', () => {
    expect(visibleEventNotice(true, null)).toBe('verify-connection');
    expect(visibleEventNotice(false, 'connection')).toBe('resend-connection');
  });

  it('shows the mail not sent notice', () => {
    expect(visibleEventNotice(false, 'email-not-sent')).toBe('email-not-sent');
  });
});

describe('resendLineText', () => {
  it('shows the confirmation while it lasts', () => {
    expect(isConfirming(3_000, 2_999)).toBe(true);
    expect(resendLineText(2_999, 60_000, 3_000)).toBe(RESEND_CONFIRMATION_TEXT);
  });

  it('shows the restarted wait once the confirmation is over', () => {
    expect(isConfirming(3_000, 3_000)).toBe(false);
    expect(resendLineText(3_000, 60_000, 3_000)).toBe('Podés pedir otro código en 0:57.');
  });

  it('shows the wait without a confirmation', () => {
    expect(isConfirming(null, 0)).toBe(false);
    expect(resendLineText(18_000, 60_000, null)).toBe('Podés pedir otro código en 0:42.');
  });

  it('disappears once the wait is over', () => {
    expect(resendLineText(60_000, 60_000, null)).toBeNull();
  });
});

describe('resolveMockResendCode', () => {
  it('mails a new code with a 10 min expiry and a 60 s wait', () => {
    expect(resolveMockResendCode(request, { scenario: 'sent', now: 1_000 })).toEqual({
      status: 'sent',
      email: 'lucho@mail.com',
      sentAt: 1_000,
      expiresAt: 601_000,
      resendAvailableAt: 61_000,
    });
  });

  it('fails to send in that scenario', () => {
    expect(resolveMockResendCode(request, { scenario: 'email-not-sent', now: 0 })).toEqual({ status: 'email-not-sent' });
  });
});

describe('createMockResendCodeSource', () => {
  const options = { delayMs: 0, fail: false, failFirstAttempts: 0 };

  it('issues a new code only when it was sent', async () => {
    const onCodeIssued = jest.fn();
    const ok = createMockResendCodeSource({ ...options, onCodeIssued });
    await expect(ok.resendCode(request)).resolves.toMatchObject({ status: 'sent' });
    expect(onCodeIssued).toHaveBeenCalledTimes(1);

    const notSent = createMockResendCodeSource({ ...options, scenario: 'email-not-sent', onCodeIssued });
    await expect(notSent.resendCode(request)).resolves.toEqual({ status: 'email-not-sent' });
    expect(onCodeIssued).toHaveBeenCalledTimes(1);
  });

  it('fails the first request by connection without issuing a code', async () => {
    const onCodeIssued = jest.fn();
    const source = createMockResendCodeSource({ ...options, failFirstAttempts: 1, onCodeIssued });
    await expect(source.resendCode(request)).rejects.toThrow();
    expect(onCodeIssued).not.toHaveBeenCalled();
    await expect(source.resendCode(request)).resolves.toMatchObject({ status: 'sent' });
    expect(onCodeIssued).toHaveBeenCalledTimes(1);
  });
});
