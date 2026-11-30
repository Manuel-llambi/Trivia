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
