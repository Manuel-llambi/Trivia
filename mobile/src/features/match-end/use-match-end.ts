import { useCallback, useEffect, useState } from 'react';

import type { MatchEnd, MatchEndSource } from './match-end-source';

export type MatchEndState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; end: MatchEnd };

/**
 * Loads the end of `matchId` through the given port. On failure it never keeps stale figures:
 * the state goes to `error`, and `retry` shows the skeleton again (DS "Carga y error").
 */
export function useMatchEnd(source: MatchEndSource, matchId: string) {
  const [state, setState] = useState<MatchEndState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    source
      .getMatchEnd(matchId)
      .then((end) => {
        if (active) setState({ status: 'ready', end });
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

  return { state, retry };
}
