import { describe, expect, it } from '@jest/globals';

import {
  attemptsLeftText,
  beginVerify,
  initialCodeStatus,
  initialStatusFor,
  statusAfterEdit,
  statusAfterRejection,
  statusAfterResend,
  codeCellLook,
  codeInputMode,
  codeRouteParams,
  failVerify,
  finishVerify,
  formatResendCountdown,
  initialVerifyState,
  isCodeComplete,
  isCodeEditable,
  isLockedStatus,
  isRedStatus,
  parseCodeParams,
  refocusesAfterRequest,
  resendRemainingMs,
  resendWaitText,
  resumeCodeParams,
  sanitizeCode,
  shouldAnnounceCountdown,
} from '../code-entry';

describe('parseCodeParams', () => {
  it('reads mail, flow and server times', () => {
    expect(
      parseCodeParams({ email: 'lucho@mail.com', flow: 'sign-up', resendAvailableAt: '60000', expiresAt: '600000' }),
    ).toEqual({ email: 'lucho@mail.com', flow: 'sign-up', resendAvailableAt: 60_000, expiresAt: 600_000, attemptsLeft: null });
  });

  it('falls back to sign-in, empty mail and no times when params are missing or invalid', () => {
    expect(parseCodeParams({})).toEqual({
      email: '',
      flow: 'sign-in',
      resendAvailableAt: null,
      expiresAt: null,
      attemptsLeft: null,
    });
    expect(parseCodeParams({ flow: 'other', resendAvailableAt: 'soon', expiresAt: ['1', '2'] })).toEqual({
      email: '',
      flow: 'sign-in',
      resendAvailableAt: null,
      expiresAt: null,
      attemptsLeft: null,
    });
  });
});

describe('codeRouteParams', () => {
  it('turns the server answer into params that parse back', () => {
    const params = codeRouteParams({ email: 'ya@mail.com', expiresAt: 600_000, resendAvailableAt: 60_000 }, 'sign-in');
    expect(params).toEqual({ email: 'ya@mail.com', flow: 'sign-in', resendAvailableAt: '60000', expiresAt: '600000' });
    expect(parseCodeParams(params)).toEqual({
      email: 'ya@mail.com',
      flow: 'sign-in',
      resendAvailableAt: 60_000,
      expiresAt: 600_000,
      attemptsLeft: null,
    });
  });
});

describe('resumeCodeParams (H13)', () => {
  const pending = { email: 'ya@mail.com', flow: 'sign-in' as const, expiresAt: 600_000, resendAvailableAt: 60_000 };

  it('resumes a fresh code without attempts', () => {
    const params = resumeCodeParams({ ...pending, attemptsLeft: null });
    expect(params).toEqual({ email: 'ya@mail.com', flow: 'sign-in', resendAvailableAt: '60000', expiresAt: '600000' });
    expect(parseCodeParams(params).attemptsLeft).toBeNull();
  });

  it('carries the attempts the server reported, D2 included', () => {
    expect(parseCodeParams(resumeCodeParams({ ...pending, attemptsLeft: 3 })).attemptsLeft).toBe(3);
    expect(parseCodeParams(resumeCodeParams({ ...pending, attemptsLeft: 0 })).attemptsLeft).toBe(0);
  });
});

describe('initialStatusFor (H13)', () => {
  it('opens D2 locked when the server reported no attempts left', () => {
    expect(initialStatusFor({ attemptsLeft: 0 })).toEqual({ kind: 'exhausted' });
    expect(isLockedStatus(initialStatusFor({ attemptsLeft: 0 }))).toBe(true);
  });

  it('opens the normal Código otherwise, with no notice (PO, 30/11/2026)', () => {
    expect(initialStatusFor({ attemptsLeft: null })).toEqual(initialCodeStatus);
    expect(initialStatusFor({ attemptsLeft: 3 })).toEqual(initialCodeStatus);
  });
});

describe('sanitizeCode', () => {
  it('keeps digits only', () => {
    expect(sanitizeCode('48 21-97')).toBe('482197');
    expect(sanitizeCode('abc')).toBe('');
  });

  it('cuts to 6 digits (paste of a longer text)', () => {
    expect(sanitizeCode('1234567')).toBe('123456');
    expect(sanitizeCode('Tu código es 482197.')).toBe('482197');
  });
});

describe('isCodeComplete', () => {
  it('is true only with exactly 6 digits', () => {
    expect(isCodeComplete('482197')).toBe(true);
    expect(isCodeComplete('48219')).toBe(false);
    expect(isCodeComplete('')).toBe(false);
    expect(isCodeComplete('48219a')).toBe(false);
  });
});

describe('codeCellLook', () => {
  it('marks typed boxes as filled and the next one as active while focused', () => {
    const looks = [0, 1, 2, 3, 4, 5].map((i) => codeCellLook(i, '48', true, 'editing'));
    expect(looks).toEqual(['filled', 'filled', 'active', 'idle', 'idle', 'idle']);
  });

  it('has no active box without focus', () => {
    expect(codeCellLook(2, '48', false, 'editing')).toBe('idle');
  });

  it('has no active box with the 6 digits typed', () => {
    const looks = [0, 1, 2, 3, 4, 5].map((i) => codeCellLook(i, '482197', true, 'editing'));
    expect(looks).toEqual(Array(6).fill('filled'));
  });

  it('keeps the look while loading, without an active box', () => {
    expect(codeCellLook(0, '482197', true, 'loading')).toBe('filled');
    expect(codeCellLook(3, '482', true, 'loading')).toBe('idle');
  });

  it('paints every box red in error and locked', () => {
    expect(codeCellLook(0, '482190', true, 'error')).toBe('error');
    expect(codeCellLook(5, '', false, 'locked')).toBe('error');
  });
});

describe('isCodeEditable', () => {
  it('lets the player type in editing and error only', () => {
    expect(isCodeEditable('editing')).toBe(true);
    expect(isCodeEditable('error')).toBe(true);
    expect(isCodeEditable('loading')).toBe(false);
    expect(isCodeEditable('locked')).toBe(false);
  });
});

describe('resend wait', () => {
  it('counts against the server time and never goes negative', () => {
    expect(resendRemainingMs(10_000, 4_000)).toBe(6_000);
    expect(resendRemainingMs(10_000, 12_000)).toBe(0);
  });

  it('formats m:ss rounding up', () => {
    expect(formatResendCountdown(42_000)).toBe('0:42');
    expect(formatResendCountdown(60_000)).toBe('1:00');
    expect(formatResendCountdown(41_200)).toBe('0:42');
    expect(formatResendCountdown(1)).toBe('0:01');
    expect(formatResendCountdown(125_000)).toBe('2:05');
  });

  it('returns null once the wait is over', () => {
    expect(formatResendCountdown(0)).toBeNull();
    expect(formatResendCountdown(-500)).toBeNull();
  });

  it('builds the wait line, or nothing at 0', () => {
    expect(resendWaitText(42_000)).toBe('Podés pedir otro código en 0:42.');
    expect(resendWaitText(0)).toBeNull();
  });
});

describe('shouldAnnounceCountdown', () => {
  it('announces when the wait starts', () => {
    expect(shouldAnnounceCountdown(null, 1_000, 60_000)).toBe(true);
  });

  it('waits 15 s between announcements', () => {
    expect(shouldAnnounceCountdown(1_000, 15_999, 45_000)).toBe(false);
    expect(shouldAnnounceCountdown(1_000, 16_000, 45_000)).toBe(true);
  });

  it('stays quiet once the wait is over', () => {
    expect(shouldAnnounceCountdown(null, 1_000, 0)).toBe(false);
    expect(shouldAnnounceCountdown(1_000, 60_000, 0)).toBe(false);
  });
});

describe('verify transitions', () => {
  it('starts idle', () => {
    expect(initialVerifyState).toEqual({ verifying: false, connectionError: false });
  });

  it('sending removes a previous connection notice', () => {
    expect(beginVerify()).toEqual({ verifying: true, connectionError: false });
  });

  it('an answer unlocks the field without notice', () => {
    expect(finishVerify()).toEqual(initialVerifyState);
  });

  it('a connection failure unlocks the field and shows the notice', () => {
    expect(failVerify()).toEqual({ verifying: false, connectionError: true });
  });
});

describe('attemptsLeftText', () => {
  it('uses the plural from 4 down to 2 attempts', () => {
    expect(attemptsLeftText(4)).toBe('Revisalo o pedí uno nuevo. Te quedan 4 intentos.');
    expect(attemptsLeftText(3)).toBe('Revisalo o pedí uno nuevo. Te quedan 3 intentos.');
    expect(attemptsLeftText(2)).toBe('Revisalo o pedí uno nuevo. Te quedan 2 intentos.');
  });

  it('uses the singular with 1 attempt left', () => {
    expect(attemptsLeftText(1)).toBe('Revisalo o pedí uno nuevo. Te queda 1 intento.');
  });
});

describe('code status transitions', () => {
  it('starts idle', () => {
    expect(initialCodeStatus).toEqual({ kind: 'idle' });
  });

  it('a mismatch shows the attempts the server reported', () => {
    expect(statusAfterRejection({ status: 'mismatch', attemptsLeft: 4 })).toEqual({ kind: 'mismatch', attemptsLeft: 4 });
    expect(statusAfterRejection({ status: 'mismatch', attemptsLeft: 1 })).toEqual({ kind: 'mismatch', attemptsLeft: 1 });
  });

  it('exhausted attempts open D2 (H9)', () => {
    expect(statusAfterRejection({ status: 'attempts-exhausted' })).toEqual({ kind: 'exhausted' });
  });

  it('expired opens its own status, not a mismatch nor D2 (H12)', () => {
    expect(statusAfterRejection({ status: 'expired' })).toEqual({ kind: 'expired' });
  });

  it('editing a digit goes back to idle', () => {
    expect(statusAfterEdit()).toEqual({ kind: 'idle' });
  });
});

describe('statusAfterResend', () => {
  it('goes back to idle from a mismatch, D2 or expired', () => {
    expect(statusAfterResend()).toEqual({ kind: 'idle' });
  });
});

describe('isLockedStatus', () => {
  it('locks D2 and expired only', () => {
    expect(isLockedStatus({ kind: 'idle' })).toBe(false);
    expect(isLockedStatus({ kind: 'mismatch', attemptsLeft: 2 })).toBe(false);
    expect(isLockedStatus({ kind: 'exhausted' })).toBe(true);
    expect(isLockedStatus({ kind: 'expired' })).toBe(true);
  });
});

describe('isRedStatus', () => {
  it('is red for a mismatch, D2 and expired, not at rest', () => {
    expect(isRedStatus({ kind: 'idle' })).toBe(false);
    expect(isRedStatus({ kind: 'mismatch', attemptsLeft: 2 })).toBe(true);
    expect(isRedStatus({ kind: 'exhausted' })).toBe(true);
    expect(isRedStatus({ kind: 'expired' })).toBe(true);
  });
});

describe('refocusesAfterRequest', () => {
  it('gives the focus back except in D2 and expired, where the keyboard stays closed', () => {
    expect(refocusesAfterRequest({ kind: 'idle' })).toBe(true);
    expect(refocusesAfterRequest({ kind: 'mismatch', attemptsLeft: 2 })).toBe(true);
    expect(refocusesAfterRequest({ kind: 'exhausted' })).toBe(false);
    expect(refocusesAfterRequest({ kind: 'expired' })).toBe(false);
  });
});

describe('codeInputMode', () => {
  const idle = { kind: 'idle' } as const;
  const mismatch = { kind: 'mismatch', attemptsLeft: 3 } as const;
  const exhausted = { kind: 'exhausted' } as const;

  it('is always locked in D2 (H9)', () => {
    expect(codeInputMode({ verifying: false, resending: false, status: exhausted })).toBe('locked');
    expect(codeInputMode({ verifying: true, resending: false, status: exhausted })).toBe('locked');
    expect(codeInputMode({ verifying: false, resending: true, status: exhausted })).toBe('locked');
  });

  it('is always locked when expired (H12), also while asking a new code', () => {
    const expired = { kind: 'expired' } as const;
    expect(codeInputMode({ verifying: false, resending: false, status: expired })).toBe('locked');
    expect(codeInputMode({ verifying: false, resending: true, status: expired })).toBe('locked');
  });

  it('is editing at rest and error while red', () => {
    expect(codeInputMode({ verifying: false, resending: false, status: idle })).toBe('editing');
    expect(codeInputMode({ verifying: false, resending: false, status: mismatch })).toBe('error');
  });

  it('is loading while checking', () => {
    expect(codeInputMode({ verifying: true, resending: false, status: idle })).toBe('loading');
  });

  it('keeps the normal look while resending from Código', () => {
    expect(codeInputMode({ verifying: false, resending: true, status: idle })).toBe('loading');
  });

  it('stays red and not editable while resending from a mismatch', () => {
    expect(codeInputMode({ verifying: false, resending: true, status: mismatch })).toBe('locked');
  });
});
