import { useCallback, useEffect, useState } from 'react';

import {
  clampSavedStakes,
  closeOpenCard,
  INITIAL_STAKES_STATE,
  saveDraft,
  selectDraft,
  selectThreshold,
  toggleCard,
  type StakeSelection,
  type StakesState,
  type TopicCardId,
} from './topic-stakes';
import type { TopicStakeContext, TopicStakesSource } from './topic-stakes-source';

export type TopicStakesLoad =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; context: TopicStakeContext };

/**
 * Server values for the confidence in today's topic plus the local card state shared by
 * both cards (open card, kept amounts, the "at least X" threshold). Lives above the two
 * cards so both share it and H10 can send the kept amounts on "Jugar la sesión". The kept
 * amounts live only in memory: leaving the screen drops them (nothing is reserved before
 * "Jugar la sesión", H10).
 *
 * `enabled` delays the request until the topic is known (the section is not shown before).
 */
export function useTopicStakes(source: TopicStakesSource, matchId: string, enabled: boolean) {
  const [request, setRequest] = useState<TopicStakesLoad>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [stakes, setStakes] = useState<StakesState>(INITIAL_STAKES_STATE);
  const load: TopicStakesLoad = enabled ? request : { status: 'idle' };

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    source
      .getTopicStakeContext(matchId)
      .then((context) => {
        if (active) setRequest({ status: 'ready', context });
      })
      .catch(() => {
        if (active) setRequest({ status: 'error' });
      });
    return () => {
      active = false;
    };
  }, [source, matchId, enabled, attempt]);

  const retry = useCallback(() => {
    setRequest({ status: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  const context = load.status === 'ready' ? load.context : null;

  // Cards only render once the context is ready, so these never run without it.
  const toggle = (card: TopicCardId) => {
    if (context) setStakes((state) => toggleCard(state, card, context.stakePresets));
  };
  const select = (selection: StakeSelection) => setStakes((state) => selectDraft(state, selection));
  const pickThreshold = (threshold: number) => setStakes((state) => selectThreshold(state, threshold));
  const save = () => {
    if (context) setStakes((state) => saveDraft(state, context.availablePulsos));
  };

  /** "Jugar la sesión" (H10): only the kept amounts count, an open card closes unsaved. */
  const closeCard = useCallback(() => setStakes(closeOpenCard), []);

  /**
   * The server rejected the total and sent the real bag (H10): the chip and the maximums
   * follow it and the kept amounts are bounded to it. Nothing is reserved here.
   */
  const syncAvailable = useCallback((availablePulsos: number) => {
    setRequest((current) =>
      current.status === 'ready' ? { status: 'ready', context: { ...current.context, availablePulsos } } : current,
    );
    setStakes((state) => ({ ...state, saved: clampSavedStakes(state.saved, availablePulsos) }));
  }, []);

  return { load, stakes, retry, toggle, select, pickThreshold, save, closeCard, syncAvailable };
}
