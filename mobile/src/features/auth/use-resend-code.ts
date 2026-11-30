import { useCallback, useEffect, useRef, useState } from 'react';

import { beginResend, failResend, initialResendState, resolveResend, type ResendState } from './resend-code';
import type { ResendCodeRequest, ResendCodeResult, ResendCodeSource } from './resend-code-source';

type Callbacks = {
  /** New code mailed: back to Código (H7) with the new server times. */
  onSent?: (result: Extract<ResendCodeResult, { status: 'sent' }>) => void;
};

/**
 * Asks another code through the port (H10). One request at a time: a double tap is ignored. No
 * automatic retries; a connection failure shows the "Carga y error" block and "Reintentar" asks
 * again. A failed request (connection or mail not sent) does not restart the wait.
 *
 * Third copy of the one-request-at-a-time guard (H3, H5): unifying it is a separate task.
 */
export function useResendCode(source: ResendCodeSource, callbacks: Callbacks = {}) {
  const [state, setState] = useState<ResendState>(initialResendState);
  const inFlight = useRef(false);
  const mounted = useRef(true);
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

  const request = useCallback(
    (payload: ResendCodeRequest) => {
      if (inFlight.current) return;
      inFlight.current = true;
      setState(beginResend());

      source
        .resendCode(payload)
        .then((result) => {
          if (!mounted.current) return;
          setState(resolveResend(result));
          if (result.status === 'sent') callbacksRef.current.onSent?.(result);
        })
        .catch(() => {
          if (mounted.current) setState(failResend());
        })
        .finally(() => {
          inFlight.current = false;
        });
    },
    [source],
  );

  /** Another request started elsewhere on the screen: the latest notice replaces this one (C4). */
  const clearNotice = useCallback(() => {
    setState((current) => (current.eventNotice === null ? current : { ...current, eventNotice: null }));
  }, []);

  return { state, request, clearNotice };
}
