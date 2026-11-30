import { mockVerifyCodeSource } from './mock-verify-code-source';
import type { ResendCodeRequest, ResendCodeResult, ResendCodeSource } from './resend-code-source';

/**
 * Temporary mock adapter until Supabase Auth is connected (frontend-only phase). Tweak these
 * constants in Expo Go:
 * - MOCK_RESEND_CODE_SCENARIO:
 *   'sent' (default): a new code is mailed. The verify mock moves to the next valid code
 *   (123456 → 654321 → 123456 → …, see `mock-verify-code-source.ts`), so the previous one stops
 *   working, and attempts go back to 5.
 *   'email-not-sent': the mail service fails every time ("No pudimos mandarte el código"); the
 *   previous code still works with the attempts it had.
 * - MOCK_RESEND_CODE_DELAY_MS: how long everything stays disabled while asking.
 * - MOCK_RESEND_CODE_FAIL: true to fail every request with a connection error.
 * - MOCK_RESEND_CODE_FAIL_FIRST_ATTEMPTS: fail only the first N requests, so "Reintentar" works.
 *
 * Expiry (10 min) and resend wait (60 s) are server configuration; the mock only echoes them. It
 * does not check the wait itself: the screen only enables the controls once it is over, and a
 * "not yet" answer is out of the MVP (PO, 30/11/2026).
 */
export type MockResendCodeScenario = 'sent' | 'email-not-sent';

export const MOCK_RESEND_CODE_SCENARIO: MockResendCodeScenario = 'sent';
export const MOCK_RESEND_CODE_DELAY_MS = 800;
export const MOCK_RESEND_CODE_FAIL = false;
export const MOCK_RESEND_CODE_FAIL_FIRST_ATTEMPTS = 0;

const MOCK_CODE_EXPIRY_MS = 10 * 60 * 1000;
const MOCK_RESEND_WAIT_MS = 60 * 1000;

type MockData = {
  scenario: MockResendCodeScenario;
  now: number;
};

/** The simulated server decision, kept pure so it is tested. */
export function resolveMockResendCode(request: ResendCodeRequest, data: MockData): ResendCodeResult {
  if (data.scenario === 'email-not-sent') return { status: 'email-not-sent' };
  return {
    status: 'sent',
    email: request.email,
    sentAt: data.now,
    expiresAt: data.now + MOCK_CODE_EXPIRY_MS,
    resendAvailableAt: data.now + MOCK_RESEND_WAIT_MS,
  };
}

type MockOptions = {
  scenario?: MockResendCodeScenario;
  delayMs?: number;
  fail?: boolean;
  failFirstAttempts?: number;
  /** Called when a new code was mailed, like the server voiding the previous one. */
  onCodeIssued?: () => void;
};

export function createMockResendCodeSource({
  scenario = MOCK_RESEND_CODE_SCENARIO,
  delayMs = MOCK_RESEND_CODE_DELAY_MS,
  fail = MOCK_RESEND_CODE_FAIL,
  failFirstAttempts = MOCK_RESEND_CODE_FAIL_FIRST_ATTEMPTS,
  onCodeIssued,
}: MockOptions = {}): ResendCodeSource {
  let attempts = 0;

  return {
    resendCode: (request) => {
      attempts += 1;
      const shouldFail = fail || attempts <= failFirstAttempts;
      return new Promise<ResendCodeResult>((done, reject) => {
        setTimeout(() => {
          if (shouldFail) {
            reject(new Error('Mock resend code connection failure'));
            return;
          }
          const result = resolveMockResendCode(request, { scenario, now: Date.now() });
          if (result.status === 'sent') onCodeIssued?.();
          done(result);
        }, delayMs);
      });
    },
  };
}

/** Shares the simulated server with `mockVerifyCodeSource`: a new code restarts its attempts. */
export const mockResendCodeSource = createMockResendCodeSource({
  onCodeIssued: () => mockVerifyCodeSource.issueNewCode(),
});
