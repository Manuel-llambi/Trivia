import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

import { resendRemainingMs, resendWaitText, shouldAnnounceCountdown } from './code-entry';
import { isConfirming, RESEND_CONFIRMATION_TEXT, resendLineText } from './resend-code';

const TICK_MS = 1_000;

/**
 * Queued (polite) announcement. react-native-web does not implement
 * `announceForAccessibilityWithOptions`, so web falls back to the plain call when it exists.
 */
function announceQueued(message: string) {
  if (typeof AccessibilityInfo.announceForAccessibilityWithOptions === 'function') {
    AccessibilityInfo.announceForAccessibilityWithOptions(message, { queue: true });
  } else if (typeof AccessibilityInfo.announceForAccessibility === 'function') {
    AccessibilityInfo.announceForAccessibility(message);
  }
}

/**
 * Resend wait of the code screen (H7, H10): counts down against `resendAvailableAt`, the time the
 * server sent (epoch ms), so the app never decides the wait. Re-reads `Date.now()` every second
 * and stops at 0, when the line disappears and "Pedir otro código" can be enabled.
 *
 * After a resend (H10) `confirmationUntil` shows "Te mandamos otro código." instead of the wait for
 * about 3 s; then the restarted wait comes back.
 *
 * Screen readers (C17): the visible line is not a live region (it would speak every second);
 * instead the text is announced politely (queued): the confirmation once, the wait when it starts
 * (after the confirmation, if any) and then at most every 15 s. A new `resendAvailableAt` (H10)
 * counts as a new start.
 */
export function useResendCountdown(resendAvailableAt: number, confirmationUntil: number | null = null) {
  const [now, setNow] = useState(() => Date.now());
  const remainingMs = resendRemainingMs(resendAvailableAt, now);
  const confirming = isConfirming(confirmationUntil, now);
  const running = remainingMs > 0 || confirming;
  const text = resendLineText(now, resendAvailableAt, confirmationUntil);
  const lastAnnouncedAt = useRef<number | null>(null);
  const announcedWait = useRef(resendAvailableAt);
  const announcedConfirmation = useRef<number | null>(null);

  // Ticks while the wait or the confirmation runs. A new wait or confirmation (H10) restarts it with
  // an immediate tick, because `now` may be stale if the previous wait had already ended.
  useEffect(() => {
    if (!running) return;
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, TICK_MS);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [running, resendAvailableAt, confirmationUntil]);

  useEffect(() => {
    if (announcedWait.current !== resendAvailableAt) {
      announcedWait.current = resendAvailableAt;
      lastAnnouncedAt.current = null;
    }
    // Read the clock here, not `now`, so a new wait is never announced with a stale time.
    const at = Date.now();
    if (isConfirming(confirmationUntil, at)) {
      if (announcedConfirmation.current !== confirmationUntil) {
        announcedConfirmation.current = confirmationUntil;
        announceQueued(RESEND_CONFIRMATION_TEXT);
      }
      // The wait is announced as a new start once the confirmation is gone.
      lastAnnouncedAt.current = null;
      return;
    }
    const remaining = resendRemainingMs(resendAvailableAt, at);
    const spoken = resendWaitText(remaining);
    if (spoken === null || !shouldAnnounceCountdown(lastAnnouncedAt.current, at, remaining)) return;
    lastAnnouncedAt.current = at;
    announceQueued(spoken);
  }, [resendAvailableAt, confirmationUntil, now]);

  return { remainingMs, text, canResend: remainingMs <= 0 };
}
