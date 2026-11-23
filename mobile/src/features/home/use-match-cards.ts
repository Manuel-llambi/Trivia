import { useCallback, useEffect, useState } from 'react';

import type { HomeMatch, MatchCardsSource } from './match-cards-source';

export type MatchCardsState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; cards: HomeMatch[] };

/**
 * Loads the home match cards through the given port. On failure it never keeps stale
 * figures: the state goes to `error`. `retry` shows the skeleton again; `refresh`
 * reloads silently (used when a countdown reaches 0, so the server decides the close).
 */
export function useMatchCards(source: MatchCardsSource) {
  const [state, setState] = useState<MatchCardsState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    source
      .getMatchCards()
      .then((cards) => {
        if (active) setState({ status: 'ready', cards });
      })
      .catch(() => {
        if (active) setState({ status: 'error' });
      });
    return () => {
      active = false;
    };
  }, [source, attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  const refresh = useCallback(() => {
    setAttempt((n) => n + 1);
  }, []);

  return { state, retry, refresh };
}
