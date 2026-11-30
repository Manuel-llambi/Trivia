import type { VerifyCodeRequest, VerifyCodeResult, VerifyCodeSource } from './verify-code-source';

/**
 * Temporary mock adapter until Supabase Auth is connected (frontend-only phase). Tweak these
 * constants in Expo Go:
 * - MOCK_VERIFY_CODE_SCENARIO:
 *   'by-data' (default): MOCK_VALID_CODE signs in; any other code is a mismatch that spends one
 *   attempt, and the last attempt answers "attempts exhausted".
 *   'expired': every code answers "expired" (H12).
 *   'attempts-exhausted': every code answers "attempts exhausted" (D2, H9).
 * - MOCK_VERIFY_CODE_DELAY_MS: how long the boxes stay locked while checking.
 * - MOCK_VERIFY_CODE_FAIL: true to fail every check with a connection error.
 * - MOCK_VERIFY_CODE_FAIL_FIRST_ATTEMPTS: fail only the first N checks, so "Reintentar" works.
 * - MOCK_VERIFY_CODE_ATTEMPTS_LEFT: attempts the code starts with (at most 5). Set it to 2 to see
 *   "Te queda 1 intento." after one wrong code (H8).
 *
 * The valid code and the attempt limit live only here, playing the server: the screen never sees
 * them. A connection failure does not spend an attempt.
 */
export type MockVerifyCodeScenario = 'by-data' | 'expired' | 'attempts-exhausted';

export const MOCK_VERIFY_CODE_SCENARIO: MockVerifyCodeScenario = 'by-data';
export const MOCK_VALID_CODE = '123456';
export const MOCK_VERIFY_CODE_DELAY_MS = 800;
export const MOCK_VERIFY_CODE_FAIL = false;
export const MOCK_VERIFY_CODE_FAIL_FIRST_ATTEMPTS = 0;
export const MOCK_VERIFY_CODE_ATTEMPTS_LEFT = 5;

/** Server configuration (5 attempts per code); echoed by the mock. */
const MOCK_MAX_ATTEMPTS = 5;

type MockData = {
  scenario: MockVerifyCodeScenario;
  validCode: string;
  /** Attempts left before this check. */
  attemptsLeft: number;
};

/** The simulated server decision, kept pure so it is tested. */
export function resolveMockVerifyCode(request: VerifyCodeRequest, data: MockData): VerifyCodeResult {
  if (data.scenario === 'expired') return { status: 'expired' };
  if (data.scenario === 'attempts-exhausted' || data.attemptsLeft <= 0) return { status: 'attempts-exhausted' };
  if (request.code === data.validCode) return { status: 'signed-in' };
  const attemptsLeft = data.attemptsLeft - 1;
  return attemptsLeft === 0 ? { status: 'attempts-exhausted' } : { status: 'mismatch', attemptsLeft };
}

type MockOptions = {
  scenario?: MockVerifyCodeScenario;
  validCode?: string;
  maxAttempts?: number;
  delayMs?: number;
  fail?: boolean;
  failFirstAttempts?: number;
  /** Attempts the code starts with, capped by `maxAttempts`. */
  startAttempts?: number;
};

export function createMockVerifyCodeSource({
  scenario = MOCK_VERIFY_CODE_SCENARIO,
  validCode = MOCK_VALID_CODE,
  maxAttempts = MOCK_MAX_ATTEMPTS,
  delayMs = MOCK_VERIFY_CODE_DELAY_MS,
  fail = MOCK_VERIFY_CODE_FAIL,
  failFirstAttempts = MOCK_VERIFY_CODE_FAIL_FIRST_ATTEMPTS,
  startAttempts = MOCK_VERIFY_CODE_ATTEMPTS_LEFT,
}: MockOptions = {}): VerifyCodeSource {
  let calls = 0;
  let attemptsLeft = Math.min(startAttempts, maxAttempts);

  return {
    verifyCode: (request) => {
      calls += 1;
      const shouldFail = fail || calls <= failFirstAttempts;
      return new Promise<VerifyCodeResult>((done, reject) => {
        setTimeout(() => {
          if (shouldFail) {
            reject(new Error('Mock verify code connection failure'));
            return;
          }
          const result = resolveMockVerifyCode(request, { scenario, validCode, attemptsLeft });
          if (result.status === 'mismatch') attemptsLeft = result.attemptsLeft;
          else if (result.status === 'attempts-exhausted') attemptsLeft = 0;
          done(result);
        }, delayMs);
      });
    },
  };
}

export const mockVerifyCodeSource = createMockVerifyCodeSource();
