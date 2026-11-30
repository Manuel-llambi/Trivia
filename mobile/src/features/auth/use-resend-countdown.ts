import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

import { resendRemainingMs, resendWaitText, shouldAnnounceCountdown } from './code-entry';

const TICK_MS = 1_000;

/**
 * Resend wait of the code screen (H7, H10): counts down against `resendAvailableAt`, the time the
 * server sent (epoch ms), so the app never decides the wait. Re-reads `Date.now()` every second
 * and stops at 0, when the line disappears and "Pedir otro código" can be enabled.
 *
 * Screen readers (C17): the visible line is not a live region (it would speak every second);
 * instead the text is announced politely (queued) when the wait starts and at most every 15 s.
 * A new `resendAvailableAt` (H10) counts as a new start.
 */
export function useResendCountdown(resendAvailableAt: number) {
  const [now, setNow] = useState(() => Date.now());
  const remainingMs = resendRemainingMs(resendAvailableAt, now);
  const running = remainingMs > 0;
  const text = resendWaitText(remainingMs);
  const lastAnnouncedAt = useRef<number | null>(null);
  const announcedWait = useRef(resendAvailableAt);

  // Ticks while the wait runs. A new wait (H10) restarts it with an immediate tick, because `now`
  // may be stale if the previous wait had already ended.
  useEffect(() => {
    if (!running) return;
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, TICK_MS);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [running, resendAvailableAt]);

  useEffect(() => {
    if (announcedWait.current !== resendAvailableAt) {
      announcedWait.current = resendAvailableAt;
      lastAnnouncedAt.current = null;
    }
    // Read the clock here, not `now`, so a new wait is never announced with a stale time.
    const at = Date.now();
    const remaining = resendRemainingMs(resendAvailableAt, at);
    const spoken = resendWaitText(remaining);
    if (spoken === null || !shouldAnnounceCountdown(lastAnnouncedAt.current, at, remaining)) return;
    lastAnnouncedAt.current = at;
    AccessibilityInfo.announceForAccessibilityWithOptions(spoken, { queue: true });
  }, [resendAvailableAt, now]);

  return { remainingMs, text, canResend: !running };
}
