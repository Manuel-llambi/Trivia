import { useCallback, useEffect, useRef, useState } from 'react';

import { isSessionClosedError } from '@/features/auth/session-closed';

import type { HomeMatch, MatchCardsSource } from './match-cards-source';

export type MatchCardsState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; cards: HomeMatch[] };

/** H13: called when the server answers that the session no longer works. */
export type SessionClosedOptions = { onSessionClosed?: () => void };

/**
 * Loads the home match cards through the given port. On failure it never keeps stale
 * figures: the state goes to `error`. `retry` shows the skeleton again; `refresh`
 * reloads silently (used when a countdown reaches 0, so the server decides the close).
 */
export function useMatchCards(source: MatchCardsSource, { onSessionClosed }: SessionClosedOptions = {}) {
  const onSessionClosedRef = useRef(onSessionClosed);
  useEffect(() => {
    onSessionClosedRef.current = onSessionClosed;
  });
  const [state, setState] = useState<MatchCardsState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    source
      .getMatchCards()
      .then((cards) => {
        if (active) setState({ status: 'ready', cards });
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

  const refresh = useCallback(() => {
    setAttempt((n) => n + 1);
  }, []);

  return { state, retry, refresh };
}
