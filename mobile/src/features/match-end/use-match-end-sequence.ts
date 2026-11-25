import { useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';

import type { MatchEnd } from './match-end-source';
import { buildMatchEndTimeline, finalMatchEndView, type MatchEndFrame, type MatchEndView } from './match-end-timeline';

/**
 * Plays the end-of-match sequence for a loaded `end` and returns what to draw now.
 * - Reduced motion: the final state at once (the aura close keeps only its vibration).
 * - The app goes to the background mid-sequence: on coming back it shows the final state, and an
 *   aura close that had not started yet does not play (provisional, pending PO).
 * Returns null while there is nothing to play.
 */
export function useMatchEndSequence(end: MatchEnd | null, reducedMotion: boolean): MatchEndView | null {
  const frames = useMemo(() => (end ? buildMatchEndTimeline(end) : null), [end]);
  // The view reached so far, tied to its frames so a new `end` never shows a stale one.
  const [played, setPlayed] = useState<{ frames: MatchEndFrame[]; view: MatchEndView } | null>(null);

  useEffect(() => {
    if (!end || !frames || reducedMotion) return;
    const final = finalMatchEndView(end);
    const timers = frames.slice(1).map((frame) => setTimeout(() => setPlayed({ frames, view: frame.view }), frame.atMs));
    const stop = () => timers.forEach(clearTimeout);
    let wentAway = false;

    const subscription = AppState.addEventListener('change', (status) => {
      if (status !== 'active') {
        wentAway = true;
        return;
      }
      if (!wentAway) return;
      stop();
      // Keep the closes already played, so coming back never fires a pulse or a vibration.
      setPlayed((current) => ({
        frames,
        view: { ...final, closes: current?.frames === frames ? current.view.closes : 0 },
      }));
    });

    return () => {
      stop();
      subscription.remove();
    };
  }, [end, frames, reducedMotion]);

  if (!end || !frames) return null;
  if (reducedMotion) return finalMatchEndView(end);
  return played?.frames === frames ? played.view : frames[0].view;
}
