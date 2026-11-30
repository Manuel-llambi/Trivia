import { useCallback, useEffect, useState } from 'react';

import type { MatchHistory, MatchHistorySource } from './match-history-source';

export type MatchHistoryState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; history: MatchHistory };

/**
 * Loads the "Historial" tab through the given port, independently of the ranking, so a
 * failure here only affects this tab. On failure it never keeps stale rows. `retry` shows
 * the skeleton again; `refresh` reloads silently (e.g. when the session window closes and
 * a pending "ganar la sesión" may have been resolved by the server).
 */
export function useMatchHistory(source: MatchHistorySource, matchId: string) {
  const [state, setState] = useState<MatchHistoryState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    source
      .getMatchHistory(matchId)
      .then((history) => {
        if (active) setState({ status: 'ready', history });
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
