import { useCallback, useEffect, useRef, useState } from 'react';

import { runWithRetries, type SessionStartStatus } from './session-start';
import type { SessionStartSource, StartSessionResult, TopicStakesPayload } from './session-start-source';

export type SessionStartState =
  | { status: Exclude<SessionStartStatus, 'started'> }
  | { status: 'started'; sessionId: string };

type Callbacks = {
  /** The server rejected the total and sent the real bag. */
  onRejected?: (availablePulsos: number) => void;
  /** Session open: leave for the first question. */
  onStarted?: (result: Extract<StartSessionResult, { status: 'started' }>) => void;
};

let requestCounter = 0;

function newRequestId(matchId: string): string {
  requestCounter += 1;
  return `${matchId}-${Date.now()}-${requestCounter}`;
}

/**
 * Sends the kept topic stakes on "Jugar la sesión" through the given port. One request at a
 * time (a double tap is ignored); network failures are retried silently (R1) with the same
 * idempotency key, and "Reintentar" reuses that key while the amounts did not change, so the
 * server never reserves twice. A definitive answer (rejected, closed) ends that key.
 */
export function useSessionStart(source: SessionStartSource, matchId: string, callbacks: Callbacks = {}) {
  const [state, setState] = useState<SessionStartState>({ status: 'idle' });
  const inFlight = useRef(false);
  const mounted = useRef(true);
  const pendingKey = useRef<{ payload: string; requestId: string } | null>(null);
  const callbacksRef = useRef(callbacks);

  useEffect(() => {
    callbacksRef.current = callbacks;
  });

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const start = useCallback(
    (stakes: TopicStakesPayload) => {
      if (inFlight.current) return;
      inFlight.current = true;

      const payload = JSON.stringify(stakes);
      const previous = pendingKey.current;
      const requestId = previous && previous.payload === payload ? previous.requestId : newRequestId(matchId);
      pendingKey.current = { payload, requestId };

      setState({ status: 'sending' });
      runWithRetries(() => source.startSession({ matchId, requestId, stakes }))
        .then((result) => {
          // A definitive answer: the next send gets a new key.
          pendingKey.current = null;
          if (!mounted.current) return;
          switch (result.status) {
            case 'started':
              setState({ status: 'started', sessionId: result.sessionId });
              callbacksRef.current.onStarted?.(result);
              break;
            case 'window-closed':
              setState({ status: 'closed' });
              break;
            case 'insufficient-pulsos':
              callbacksRef.current.onRejected?.(result.availablePulsos);
              setState({ status: 'rejected' });
              break;
          }
        })
        .catch(() => {
          // Keep the key: "Reintentar" with the same amounts is the same request.
          if (mounted.current) setState({ status: 'error' });
        })
        .finally(() => {
          inFlight.current = false;
        });
    },
    [source, matchId],
  );

  return { state, start };
}
