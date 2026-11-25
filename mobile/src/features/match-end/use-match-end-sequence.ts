import { useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';

import { auraClosePlayed, markAuraClosePlayed } from './aura-close-registry';
import type { MatchEnd } from './match-end-source';
import {
  buildMatchEndTimeline,
  finalMatchEndView,
  settledWithoutClose,
  type MatchEndFrame,
  type MatchEndView,
} from './match-end-timeline';

/**
 * Plays the end-of-match sequence for a loaded `end` and returns what to draw now.
 * - Reduced motion: the final state at once (the aura close keeps only its vibration).
 * - The app goes to the background mid-sequence: on coming back it shows the final state, and an
 *   aura close that had not started yet does not play (provisional, pending PO).
 * - The aura close of this match already played in this run (the screen mounted again): the final
 *   state at once, with no second pulse or vibration (H21).
 * Returns null while there is nothing to play.
 */
export function useMatchEndSequence(end: MatchEnd | null, reducedMotion: boolean): MatchEndView | null {
  const frames = useMemo(() => (end ? buildMatchEndTimeline(end) : null), [end]);
  // Read once per `end`, before this mount records its own close.
  const replayed = useMemo(() => (end ? auraClosePlayed(end.matchId) : false), [end]);
  // The view reached so far, tied to its frames so a new `end` never shows a stale one.
  const [played, setPlayed] = useState<{ frames: MatchEndFrame[]; view: MatchEndView } | null>(null);

  useEffect(() => {
    if (!end || !frames || reducedMotion || replayed) return;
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
  }, [end, frames, reducedMotion, replayed]);

  let view: MatchEndView | null = null;
  if (end && frames) {
    if (replayed) view = settledWithoutClose(end);
    else if (reducedMotion) view = finalMatchEndView(end);
    else view = played?.frames === frames ? played.view : frames[0].view;
  }

  const closed = !!view && view.closes > 0;
  const matchId = end?.matchId;
  useEffect(() => {
    if (closed && matchId !== undefined) markAuraClosePlayed(matchId);
  }, [closed, matchId]);

  return view;
}
