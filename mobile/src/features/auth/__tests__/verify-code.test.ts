import { describe, expect, it } from '@jest/globals';

import { createMockVerifyCodeSource, resolveMockVerifyCode } from '../mock-verify-code-source';
import type { VerifyCodeRequest } from '../verify-code-source';

const request = (code: string): VerifyCodeRequest => ({ email: 'ya@mail.com', code, flow: 'sign-in' });
const data = { scenario: 'by-data' as const, validCode: '123456', attemptsLeft: 5 };

describe('resolveMockVerifyCode', () => {
  it('signs in with the valid code', () => {
    expect(resolveMockVerifyCode(request('123456'), data)).toEqual({ status: 'signed-in' });
  });

  it('spends one attempt on a wrong code', () => {
    expect(resolveMockVerifyCode(request('482190'), data)).toEqual({ status: 'mismatch', attemptsLeft: 4 });
  });

  it('answers attempts exhausted on the last wrong attempt', () => {
    expect(resolveMockVerifyCode(request('482190'), { ...data, attemptsLeft: 1 })).toEqual({
      status: 'attempts-exhausted',
    });
  });

  it('rejects even the valid code with no attempts left', () => {
    expect(resolveMockVerifyCode(request('123456'), { ...data, attemptsLeft: 0 })).toEqual({
      status: 'attempts-exhausted',
    });
  });

  it('answers expired in the expired scenario, even with the valid code', () => {
    expect(resolveMockVerifyCode(request('123456'), { ...data, scenario: 'expired' })).toEqual({ status: 'expired' });
  });

  it('answers attempts exhausted in that scenario', () => {
    expect(resolveMockVerifyCode(request('123456'), { ...data, scenario: 'attempts-exhausted' })).toEqual({
      status: 'attempts-exhausted',
    });
  });
});

describe('createMockVerifyCodeSource', () => {
  it('counts attempts across checks', async () => {
    const source = createMockVerifyCodeSource({ delayMs: 0, maxAttempts: 2, fail: false, failFirstAttempts: 0 });
    await expect(source.verifyCode(request('000000'))).resolves.toEqual({ status: 'mismatch', attemptsLeft: 1 });
    await expect(source.verifyCode(request('000000'))).resolves.toEqual({ status: 'attempts-exhausted' });
    await expect(source.verifyCode(request('123456'))).resolves.toEqual({ status: 'attempts-exhausted' });
  });

  it('can start with fewer attempts to reach the singular quickly', async () => {
    const source = createMockVerifyCodeSource({ delayMs: 0, startAttempts: 2, fail: false, failFirstAttempts: 0 });
    await expect(source.verifyCode(request('000000'))).resolves.toEqual({ status: 'mismatch', attemptsLeft: 1 });
    await expect(source.verifyCode(request('000000'))).resolves.toEqual({ status: 'attempts-exhausted' });
  });

  it('never starts with more attempts than the limit', async () => {
    const source = createMockVerifyCodeSource({ delayMs: 0, maxAttempts: 2, startAttempts: 9, fail: false, failFirstAttempts: 0 });
    await expect(source.verifyCode(request('000000'))).resolves.toEqual({ status: 'mismatch', attemptsLeft: 1 });
  });

  it('fails the first check by connection without spending an attempt', async () => {
    const source = createMockVerifyCodeSource({ delayMs: 0, maxAttempts: 1, fail: false, failFirstAttempts: 1 });
    await expect(source.verifyCode(request('000000'))).rejects.toThrow();
    await expect(source.verifyCode(request('123456'))).resolves.toEqual({ status: 'signed-in' });
  });
});

describe('mailCode (H11)', () => {
  const options = { delayMs: 0, fail: false, failFirstAttempts: 0 };

  it('keeps the first valid code on the first mailed code', async () => {
    const source = createMockVerifyCodeSource(options);
    source.mailCode();
    await expect(source.verifyCode(request('123456'))).resolves.toEqual({ status: 'signed-in' });
  });

  it('voids the previous code from the second mailed code on', async () => {
    const source = createMockVerifyCodeSource(options);
    source.mailCode();
    source.mailCode();
    await expect(source.verifyCode(request('123456'))).resolves.toEqual({ status: 'mismatch', attemptsLeft: 4 });
    await expect(source.verifyCode(request('654321'))).resolves.toEqual({ status: 'signed-in' });
  });

  it('counts a resend as a mailed code', async () => {
    const source = createMockVerifyCodeSource(options);
    source.issueNewCode();
    source.mailCode();
    await expect(source.verifyCode(request('123456'))).resolves.toEqual({ status: 'signed-in' });
  });
});

describe('resumeCode (H13)', () => {
  const options = { delayMs: 0, fail: false, failFirstAttempts: 0 };

  it('keeps counting from the attempts the server last reported', async () => {
    const source = createMockVerifyCodeSource(options);
    source.resumeCode(3);
    await expect(source.verifyCode(request('000000'))).resolves.toEqual({ status: 'mismatch', attemptsLeft: 2 });
    await expect(source.verifyCode(request('123456'))).resolves.toEqual({ status: 'signed-in' });
  });

  it('stays exhausted when resumed in D2, and a new code voids it', async () => {
    const source = createMockVerifyCodeSource(options);
    source.resumeCode(0);
    await expect(source.verifyCode(request('123456'))).resolves.toEqual({ status: 'attempts-exhausted' });
    source.mailCode();
    await expect(source.verifyCode(request('654321'))).resolves.toEqual({ status: 'signed-in' });
  });

  it('starts with the full limit when no attempts were reported', async () => {
    const source = createMockVerifyCodeSource(options);
    source.resumeCode(null);
    await expect(source.verifyCode(request('000000'))).resolves.toEqual({ status: 'mismatch', attemptsLeft: 4 });
  });
});

describe('issueNewCode (H10)', () => {
  const options = { delayMs: 0, fail: false, failFirstAttempts: 0 };

  it('restarts the attempts after they were exhausted', async () => {
    const source = createMockVerifyCodeSource({ ...options, startAttempts: 1 });
    await expect(source.verifyCode(request('000000'))).resolves.toEqual({ status: 'attempts-exhausted' });
    source.issueNewCode();
    await expect(source.verifyCode(request('000000'))).resolves.toEqual({ status: 'mismatch', attemptsLeft: 4 });
  });

  it('voids the previous code: the next valid code signs in, the old one does not', async () => {
    const source = createMockVerifyCodeSource(options);
    source.issueNewCode();
    await expect(source.verifyCode(request('123456'))).resolves.toEqual({ status: 'mismatch', attemptsLeft: 4 });
    await expect(source.verifyCode(request('654321'))).resolves.toEqual({ status: 'signed-in' });
  });

  it('loops through the valid codes', async () => {
    const source = createMockVerifyCodeSource(options);
    source.issueNewCode();
    source.issueNewCode();
    await expect(source.verifyCode(request('123456'))).resolves.toEqual({ status: 'signed-in' });
  });

  it('applies the expired and exhausted scenarios to the first code only', async () => {
    const expired = createMockVerifyCodeSource({ ...options, scenario: 'expired' });
    expired.issueNewCode();
    await expect(expired.verifyCode(request('654321'))).resolves.toEqual({ status: 'signed-in' });

    const exhausted = createMockVerifyCodeSource({ ...options, scenario: 'attempts-exhausted' });
    exhausted.issueNewCode();
    await expect(exhausted.verifyCode(request('000000'))).resolves.toEqual({ status: 'mismatch', attemptsLeft: 4 });
  });
});
