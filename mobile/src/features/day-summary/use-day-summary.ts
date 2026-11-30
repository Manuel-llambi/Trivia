import { useCallback, useEffect, useState } from 'react';

import type { DaySummary, DaySummarySource } from './day-summary-source';

export type DaySummaryState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; summary: DaySummary };

/**
 * Loads the Day summary through the given port. On failure it never keeps stale figures:
 * the state goes to `error`, and `retry` shows the skeleton again (DS "Carga y error").
 */
export function useDaySummary(source: DaySummarySource, sessionId: string) {
  const [state, setState] = useState<DaySummaryState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    source
      .getDaySummary(sessionId)
      .then((summary) => {
        if (active) setState({ status: 'ready', summary });
      })
      .catch(() => {
        if (active) setState({ status: 'error' });
      });
    return () => {
      active = false;
    };
  }, [source, sessionId, attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  return { state, retry };
}
