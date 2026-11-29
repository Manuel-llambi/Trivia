import type { SignUpCodeRequest, SignUpCodeResult, SignUpCodeSource } from './sign-up-code-source';

/**
 * Temporary mock adapter until Supabase Auth is connected (frontend-only phase). Tweak these
 * constants in Expo Go:
 * - MOCK_SIGN_UP_CODE_SCENARIO:
 *   'by-data' (default): answers from the mock data below, in the server's order: a mail in
 *   MOCK_EXISTING_EMAILS gives A2 (even if the nickname is also taken), then a nickname in
 *   MOCK_TAKEN_NICKNAMES (ignoring case) gives "nickname taken", otherwise the code is sent.
 *   'email-not-sent': the mail service fails every time ("No pudimos mandarte el código").
 * - MOCK_SIGN_UP_CODE_DELAY_MS: how long the form stays disabled while sending.
 * - MOCK_SIGN_UP_CODE_FAIL: true to fail every send with a connection error.
 * - MOCK_SIGN_UP_CODE_FAIL_FIRST_ATTEMPTS: fail only the first N sends, so "Reintentar" works.
 *
 * Expiry (10 min) and resend wait (60 s) are server configuration; the mock only echoes them.
 */
export type MockSignUpCodeScenario = 'by-data' | 'email-not-sent';

export const MOCK_SIGN_UP_CODE_SCENARIO: MockSignUpCodeScenario = 'by-data';
export const MOCK_SIGN_UP_CODE_DELAY_MS = 800;
export const MOCK_SIGN_UP_CODE_FAIL = false;
export const MOCK_SIGN_UP_CODE_FAIL_FIRST_ATTEMPTS = 0;

/** Already registered mails (normalized). */
export const MOCK_EXISTING_EMAILS: readonly string[] = ['ya@mail.com'];
/** Nicknames already in use; compared ignoring case, like the server. */
export const MOCK_TAKEN_NICKNAMES: readonly string[] = ['Lucho'];

const MOCK_CODE_EXPIRY_MS = 10 * 60 * 1000;
const MOCK_RESEND_WAIT_MS = 60 * 1000;

type MockData = {
  scenario: MockSignUpCodeScenario;
  existingEmails: readonly string[];
  takenNicknames: readonly string[];
  now: number;
};

/** The simulated server decision, kept pure so its order (A2 before taken nickname) is tested. */
export function resolveMockSignUpCode(request: SignUpCodeRequest, data: MockData): SignUpCodeResult {
  if (data.existingEmails.includes(request.email)) return { status: 'email-has-account', email: request.email };
  const nickname = request.nickname.toLowerCase();
  if (data.takenNicknames.some((taken) => taken.toLowerCase() === nickname)) return { status: 'nickname-taken' };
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
  scenario?: MockSignUpCodeScenario;
  delayMs?: number;
  fail?: boolean;
  failFirstAttempts?: number;
  existingEmails?: readonly string[];
  takenNicknames?: readonly string[];
};

export function createMockSignUpCodeSource({
  scenario = MOCK_SIGN_UP_CODE_SCENARIO,
  delayMs = MOCK_SIGN_UP_CODE_DELAY_MS,
  fail = MOCK_SIGN_UP_CODE_FAIL,
  failFirstAttempts = MOCK_SIGN_UP_CODE_FAIL_FIRST_ATTEMPTS,
  existingEmails = MOCK_EXISTING_EMAILS,
  takenNicknames = MOCK_TAKEN_NICKNAMES,
}: MockOptions = {}): SignUpCodeSource {
  let attempts = 0;

  return {
    requestSignUpCode: (request) => {
      attempts += 1;
      const shouldFail = fail || attempts <= failFirstAttempts;
      return new Promise<SignUpCodeResult>((done, reject) => {
        setTimeout(() => {
          if (shouldFail) {
            reject(new Error('Mock sign-up code connection failure'));
            return;
          }
          done(resolveMockSignUpCode(request, { scenario, existingEmails, takenNicknames, now: Date.now() }));
        }, delayMs);
      });
    },
  };
}

export const mockSignUpCodeSource = createMockSignUpCodeSource();
