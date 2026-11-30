import { useCallback, useEffect, useRef, useState } from 'react';

import { isSessionClosedError } from '@/features/auth/session-closed';

import type { HomeHeaderData, HomeHeaderSource } from './home-header-source';

export type HomeHeaderState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; data: HomeHeaderData };

/** H13: called when the server answers that the session no longer works. */
export type SessionClosedOptions = { onSessionClosed?: () => void };

/**
 * Loads the home header through the given port. On failure it never keeps stale
 * values: the state goes to `error` and `retry` starts a fresh load.
 */
export function useHomeHeader(source: HomeHeaderSource, { onSessionClosed }: SessionClosedOptions = {}) {
  const onSessionClosedRef = useRef(onSessionClosed);
  useEffect(() => {
    onSessionClosedRef.current = onSessionClosed;
  });
  const [state, setState] = useState<HomeHeaderState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    source
      .getHomeHeader()
      .then((data) => {
        if (active) setState({ status: 'ready', data });
      })
      .catch((error: unknown) => {
        if (!active) return;
        // The server closed the session (H13): the screen leaves for Iniciar sesión, no error block.
        if (isSessionClosedError(error)) onSessionClosedRef.current?.();
        else setState({ status: 'error' });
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
