import { mockSessionServerError } from '@/features/auth/mock-session-server';

import type { HomeHeaderData, HomeHeaderSource } from './home-header-source';

/**
 * Temporary mock adapter until the Supabase backend exists.
 * Tweak these constants to preview each state in Expo Go:
 * - MOCK_DELAY_MS: how long the loading skeleton stays on screen.
 * - MOCK_FAIL: true to show the error pill (tap it to retry).
 * - MOCK_FAIL_FIRST_ATTEMPTS: fail only the first N calls, so retry succeeds afterwards.
 * - H13: the account session scenario (`MOCK_SESSION_SCENARIO` in `mock-session-source.ts`) can make
 *   every call answer "session closed" or fail with no connection.
 */
export const MOCK_DELAY_MS = 800;
export const MOCK_FAIL = false;
export const MOCK_FAIL_FIRST_ATTEMPTS = 0;

/** Values from the reference screen (Dashboard/Todas.png). */
export const MOCK_HOME_HEADER: HomeHeaderData = {
  nickname: 'Manuel',
  initials: 'MA',
  aura: 1,
  progress: 16,
  pulsosPerAura: 25,
};

type MockOptions = {
  delayMs?: number;
  fail?: boolean;
  failFirstAttempts?: number;
  data?: HomeHeaderData;
};

export function createMockHomeHeaderSource({
  delayMs = MOCK_DELAY_MS,
  fail = MOCK_FAIL,
  failFirstAttempts = MOCK_FAIL_FIRST_ATTEMPTS,
  data = MOCK_HOME_HEADER,
}: MockOptions = {}): HomeHeaderSource {
  let attempts = 0;
  return {
    getHomeHeader: () =>
      new Promise((resolve, reject) => {
        attempts += 1;
        const shouldFail = fail || attempts <= failFirstAttempts;
        setTimeout(() => {
          const sessionError = mockSessionServerError();
          if (sessionError) reject(sessionError);
          else if (shouldFail) reject(new Error('Mock home header source failure'));
          else resolve(data);
        }, delayMs);
      }),
  };
}

export const mockHomeHeaderSource = createMockHomeHeaderSource();
