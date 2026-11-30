import { MOCK_EXISTING_EMAILS } from './mock-sign-up-code-source';
import { mockVerifyCodeSource } from './mock-verify-code-source';
import type { SignInCodeRequest, SignInCodeResult, SignInCodeSource } from './sign-in-code-source';

/**
 * Temporary mock adapter until Supabase Auth is connected (frontend-only phase). Tweak these
 * constants in Expo Go:
 * - MOCK_SIGN_IN_CODE_SCENARIO:
 *   'by-data' (default): a mail in MOCK_EXISTING_EMAILS (shared with Crear cuenta, so A2 leads to
 *   a mail that can sign in) gets its code; any other mail answers "no account" (B2, H6).
 *   'email-not-sent': same account check first, then the mail service fails every time
 *   ("No pudimos mandarte el código").
 * - MOCK_SIGN_IN_CODE_DELAY_MS: how long the form stays disabled while sending.
 * - MOCK_SIGN_IN_CODE_FAIL: true to fail every send with a connection error.
 * - MOCK_SIGN_IN_CODE_FAIL_FIRST_ATTEMPTS: fail only the first N sends, so "Reintentar" works.
 *
 * Expiry (10 min) and resend wait (60 s) are server configuration; the mock only echoes them. It
 * does not check the wait itself: the form only sends again once it is over (H11).
 *
 * Each code it mails tells the verify mock (`mailCode()`): from the second code of the app run on,
 * the previous code stops working (H11), like a resend (H10).
 */
export type MockSignInCodeScenario = 'by-data' | 'email-not-sent';

export const MOCK_SIGN_IN_CODE_SCENARIO: MockSignInCodeScenario = 'by-data';
export const MOCK_SIGN_IN_CODE_DELAY_MS = 800;
export const MOCK_SIGN_IN_CODE_FAIL = false;
export const MOCK_SIGN_IN_CODE_FAIL_FIRST_ATTEMPTS = 0;

const MOCK_CODE_EXPIRY_MS = 10 * 60 * 1000;
const MOCK_RESEND_WAIT_MS = 60 * 1000;

type MockData = {
  scenario: MockSignInCodeScenario;
  existingEmails: readonly string[];
  now: number;
};

/** The simulated server decision, kept pure so its order (account check first) is tested. */
export function resolveMockSignInCode(request: SignInCodeRequest, data: MockData): SignInCodeResult {
  if (!data.existingEmails.includes(request.email)) return { status: 'no-account', email: request.email };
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
  scenario?: MockSignInCodeScenario;
  delayMs?: number;
  fail?: boolean;
  failFirstAttempts?: number;
  existingEmails?: readonly string[];
  /** Called when a code was mailed, like the server voiding the previous one. */
  onCodeIssued?: () => void;
};

export function createMockSignInCodeSource({
  scenario = MOCK_SIGN_IN_CODE_SCENARIO,
  delayMs = MOCK_SIGN_IN_CODE_DELAY_MS,
  fail = MOCK_SIGN_IN_CODE_FAIL,
  failFirstAttempts = MOCK_SIGN_IN_CODE_FAIL_FIRST_ATTEMPTS,
  existingEmails = MOCK_EXISTING_EMAILS,
  onCodeIssued,
}: MockOptions = {}): SignInCodeSource {
  let attempts = 0;

  return {
    requestSignInCode: (request) => {
      attempts += 1;
      const shouldFail = fail || attempts <= failFirstAttempts;
      return new Promise<SignInCodeResult>((done, reject) => {
        setTimeout(() => {
          if (shouldFail) {
            reject(new Error('Mock sign-in code connection failure'));
            return;
          }
          const result = resolveMockSignInCode(request, { scenario, existingEmails, now: Date.now() });
          if (result.status === 'sent') onCodeIssued?.();
          done(result);
        }, delayMs);
      });
    },
  };
}

/** Shares the simulated server with `mockVerifyCodeSource` (H11). */
export const mockSignInCodeSource = createMockSignInCodeSource({
  onCodeIssued: () => mockVerifyCodeSource.mailCode(),
});
