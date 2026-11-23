import { useCallback, useEffect, useState } from 'react';

import type { HomeHeaderData, HomeHeaderSource } from './home-header-source';

export type HomeHeaderState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; data: HomeHeaderData };

/**
 * Loads the home header through the given port. On failure it never keeps stale
 * values: the state goes to `error` and `retry` starts a fresh load.
 */
export function useHomeHeader(source: HomeHeaderSource) {
  const [state, setState] = useState<HomeHeaderState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    source
      .getHomeHeader()
      .then((data) => {
        if (active) setState({ status: 'ready', data });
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

  return { state, retry };
}
