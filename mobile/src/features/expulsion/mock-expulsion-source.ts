import type { ExpulsionSource } from './expulsion-source';
import { markMockExpulsionSeen, pendingMockExpulsion } from './mock-expulsion-registry';

/**
 * Temporary mock adapter until the Supabase backend exists. It answers from the shared
 * expulsion registry, so the scenarios live where the expulsion happens:
 * - mid-session: `MOCK_QUESTION_SCENARIO` `bust` or `answered-bust` in `mock-question-source.ts`;
 * - on opening the match: `MOCK_SCENARIO` `out-unseen` or `expelled-after-session` in
 *   `mock-match-detail-source.ts`.
 * - MOCK_EXPULSION_DELAY_MS: how long the request takes.
 * - MOCK_EXPULSION_FAIL: true to fail every request (the Match detail stays usable without
 *   the sheet, which is asked again the next time the screen is focused).
 * Marking as seen is applied at once (and answered after the delay), so a Match detail opened
 * right after closing the sheet never shows it again.
 */
export const MOCK_EXPULSION_DELAY_MS = 300;
export const MOCK_EXPULSION_FAIL = false;

type MockOptions = { delayMs?: number; fail?: boolean };

export function createMockExpulsionSource({
  delayMs = MOCK_EXPULSION_DELAY_MS,
  fail = MOCK_EXPULSION_FAIL,
}: MockOptions = {}): ExpulsionSource {
  const later = <T>(work: () => T) =>
    new Promise<T>((resolve, reject) => {
      setTimeout(() => {
        if (fail) reject(new Error('Mock expulsion source failure'));
        else resolve(work());
      }, delayMs);
    });

  return {
    getPendingExpulsion: (matchId) => later(() => pendingMockExpulsion(matchId)),
    markExpulsionSeen: (matchId) => {
      if (!fail) markMockExpulsionSeen(matchId);
      return later(() => undefined);
    },
  };
}

export const mockExpulsionSource = createMockExpulsionSource();
