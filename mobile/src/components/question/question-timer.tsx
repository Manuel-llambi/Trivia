import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

import { TimerBar } from '@/components/ds/progress-bar';
import {
  displaySeconds,
  formatTimer,
  formatTimerLabel,
  isUrgent,
  remainingMs,
  timerAnnouncement,
  timerFraction,
} from '@/features/question/question';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

/** Redraw rate of the running bar (the figure changes once per second). */
const TICK_MS = 100;
/** With reduced motion the bar moves in whole seconds, so it only needs a slower check. */
const STEPPED_TICK_MS = 250;

type QuestionTimerProps = {
  /** Local time at which the server's visible time ends. */
  deadline: number;
  visibleMs: number;
  /** Stopped at this time left (after "Responder", or 0); null while it runs. */
  frozenMs: number | null;
  /** Called once when the visible time reaches 0 while running. */
  onExpire: () => void;
};

/**
 * Timer of the question. It only mirrors the server deadline: it never decides that time is
 * over for the server (the verdict does). Ticks in its own component so the rest of the screen
 * does not redraw ten times per second. Announced only at 10, 5 and 0 seconds.
 */
export function QuestionTimer({ deadline, visibleMs, frozenMs, onExpire }: QuestionTimerProps) {
  const reducedMotion = useReducedMotion();
  const [now, setNow] = useState(() => Date.now());
  const running = frozenMs === null;
  const ms = Math.min(visibleMs, running ? remainingMs(deadline, now) : frozenMs);
  const seconds = displaySeconds(ms);
  const onExpireRef = useRef(onExpire);
  const announced = useRef<number | null>(null);

  useEffect(() => {
    onExpireRef.current = onExpire;
  });

  useEffect(() => {
    if (!running) return;
    const tick = () => {
      const current = Date.now();
      setNow(current);
      if (remainingMs(deadline, current) <= 0) onExpireRef.current();
    };
    const timer = setInterval(tick, reducedMotion ? STEPPED_TICK_MS : TICK_MS);
    return () => clearInterval(timer);
  }, [running, deadline, reducedMotion]);

  // One announcement per threshold; a frozen timer is not announced again.
  useEffect(() => {
    if (!running || announced.current === seconds) return;
    const message = timerAnnouncement(seconds);
    if (!message) return;
    announced.current = seconds;
    AccessibilityInfo.announceForAccessibility(message);
  }, [running, seconds]);

  return (
    <TimerBar
      fraction={timerFraction(ms, visibleMs, reducedMotion)}
      digits={formatTimer(seconds)}
      urgent={isUrgent(seconds)}
      accessibilityLabel={formatTimerLabel(seconds)}
    />
  );
}
