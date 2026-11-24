import { useCallback, useEffect, useState } from 'react';

import type { MatchDetail, MatchDetailSource } from './match-detail-source';

export type MatchDetailState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; detail: MatchDetail };

/**
 * Loads the Match detail through the given port. On failure it never keeps stale
 * figures: the state goes to `error`. `retry` shows the skeleton again; `refresh`
 * reloads silently (used when the window countdown reaches 0, so the server decides).
 */
export function useMatchDetail(source: MatchDetailSource, matchId: string) {
  const [state, setState] = useState<MatchDetailState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    source
      .getMatchDetail(matchId)
      .then((detail) => {
        if (active) setState({ status: 'ready', detail });
      })
      .catch(() => {
        if (active) setState({ status: 'error' });
      });
    return () => {
      active = false;
    };
  }, [source, matchId, attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  const refresh = useCallback(() => {
    setAttempt((n) => n + 1);
  }, []);

  return { state, retry, refresh };
}
