import type { VerifyCodeRequest, VerifyCodeResult, VerifyCodeSource } from './verify-code-source';

/**
 * Temporary mock adapter until Supabase Auth is connected (frontend-only phase). Tweak these
 * constants in Expo Go:
 * - MOCK_VERIFY_CODE_SCENARIO:
 *   'by-data' (default): the current code of MOCK_VALID_CODES signs in; any other code is a mismatch that spends one
 *   attempt, and the last attempt answers "attempts exhausted".
 *   'expired': every code answers "expired" (H12).
 *   'attempts-exhausted': every code answers "attempts exhausted" (D2, H9).
 * - MOCK_VERIFY_CODE_DELAY_MS: how long the boxes stay locked while checking.
 * - MOCK_VERIFY_CODE_FAIL: true to fail every check with a connection error.
 * - MOCK_VERIFY_CODE_FAIL_FIRST_ATTEMPTS: fail only the first N checks, so "Reintentar" works.
 * - MOCK_VERIFY_CODE_ATTEMPTS_LEFT: attempts the first code starts with (at most 5). Set it to 2 to
 *   see "Te queda 1 intento." after one wrong code (H8).
 *
 * New code (H10): `issueNewCode()` plays the server mailing another code. The valid code moves to
 * the next one of MOCK_VALID_CODES (123456 → 654321 → 123456 → …), so the previous code stops
 * working; attempts go back to 5 and the scenario goes back to 'by-data' (so 'expired' and
 * 'attempts-exhausted' only apply to the first code and D2 / expired can be left).
 *
 * Resumed code (H13): `resumeCode()` keeps the first valid code with the stored attempts.
 *
 * Code mailed from a form (H3 / H5, H11): `mailCode()`. The first mailed code of the app run is the
 * first of MOCK_VALID_CODES; from the second one on it works like `issueNewCode()`, so changing the
 * mail (or sending again) and asking another code voids the previous one.
 *
 * The valid code and the attempt limit live only here, playing the server: the screen never sees
 * them. A connection failure does not spend an attempt.
 */
export type MockVerifyCodeScenario = 'by-data' | 'expired' | 'attempts-exhausted';

export const MOCK_VERIFY_CODE_SCENARIO: MockVerifyCodeScenario = 'by-data';
/** Valid code of the first mailed code, then of each new one, in a loop (H10). */
export const MOCK_VALID_CODES: readonly string[] = ['123456', '654321'];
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
  validCodes?: readonly string[];
  maxAttempts?: number;
  delayMs?: number;
  fail?: boolean;
  failFirstAttempts?: number;
  /** Attempts the code starts with, capped by `maxAttempts`. */
  startAttempts?: number;
};

/** The verify port plus the mock-only hook the resend mock calls when it mails a new code. */
export type MockVerifyCodeSource = VerifyCodeSource & {
  /** A new code was mailed: next valid code, attempts back to the limit, scenario 'by-data'. */
  issueNewCode(): void;
  /** A form mailed a code (H3 / H5): nothing on the first one, `issueNewCode()` from then on. */
  mailCode(): void;
  /**
   * The app reopened on a pending code (H13): it stays the current one (first of MOCK_VALID_CODES)
   * with the attempts the server last reported (`null`: the full limit). The next mailed code voids it.
   */
  resumeCode(attemptsLeft: number | null): void;
};

export function createMockVerifyCodeSource({
  scenario: firstScenario = MOCK_VERIFY_CODE_SCENARIO,
  validCodes = MOCK_VALID_CODES,
  maxAttempts = MOCK_MAX_ATTEMPTS,
  delayMs = MOCK_VERIFY_CODE_DELAY_MS,
  fail = MOCK_VERIFY_CODE_FAIL,
  failFirstAttempts = MOCK_VERIFY_CODE_FAIL_FIRST_ATTEMPTS,
  startAttempts = MOCK_VERIFY_CODE_ATTEMPTS_LEFT,
}: MockOptions = {}): MockVerifyCodeSource {
  let calls = 0;
  let attemptsLeft = Math.min(startAttempts, maxAttempts);
  let scenario = firstScenario;
  let codeIndex = 0;
  let mailed = false;

  const issueNewCode = () => {
    mailed = true;
    codeIndex += 1;
    attemptsLeft = maxAttempts;
    scenario = 'by-data';
  };

  return {
    issueNewCode,
    mailCode: () => {
      if (mailed) issueNewCode();
      else mailed = true;
    },
    resumeCode: (reported) => {
      mailed = true;
      attemptsLeft = reported === null ? maxAttempts : Math.min(reported, maxAttempts);
    },
    verifyCode: (request) => {
      calls += 1;
      const shouldFail = fail || calls <= failFirstAttempts;
      return new Promise<VerifyCodeResult>((done, reject) => {
        setTimeout(() => {
          if (shouldFail) {
            reject(new Error('Mock verify code connection failure'));
            return;
          }
          const validCode = validCodes[codeIndex % validCodes.length];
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
