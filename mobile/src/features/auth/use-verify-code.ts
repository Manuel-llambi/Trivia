import { useCallback, useEffect, useRef, useState } from 'react';

import { beginVerify, failVerify, finishVerify, initialVerifyState, type VerifyState } from './code-entry';
import type { VerifyCodeRequest, VerifyCodeResult, VerifyCodeSource } from './verify-code-source';

type Callbacks = {
  /** Valid code: the server created the session; the screen opens the game (H7). */
  onSignedIn?: () => void;
  /** Wrong, exhausted or expired code (H8, H9, H12). */
  onRejected?: (result: Exclude<VerifyCodeResult, { status: 'signed-in' }>) => void;
};

/**
 * Checks the code through the port. One request at a time: the automatic send on the sixth digit
 * plus a tap on "Entrar" sends once. No automatic retries; a connection failure shows the
 * "Carga y error" block and "Reintentar" sends the same digits again (PO, 26/11/2026).
 */
export function useVerifyCode(source: VerifyCodeSource, callbacks: Callbacks = {}) {
  const [state, setState] = useState<VerifyState>(initialVerifyState);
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

  const verify = useCallback(
    (payload: VerifyCodeRequest) => {
      if (inFlight.current) return;
      inFlight.current = true;
      setState(beginVerify());

      source
        .verifyCode(payload)
        .then((result) => {
          if (!mounted.current) return;
          setState(finishVerify());
          if (result.status === 'signed-in') callbacksRef.current.onSignedIn?.();
          else callbacksRef.current.onRejected?.(result);
        })
        .catch(() => {
          if (mounted.current) setState(failVerify());
        })
        .finally(() => {
          inFlight.current = false;
        });
    },
    [source],
  );

  /** A new code was asked (H10): the latest event notice replaces this one (C4). */
  const clearConnectionError = useCallback(() => {
    setState((current) => (current.connectionError ? { ...current, connectionError: false } : current));
  }, []);

  return { state, verify, clearConnectionError };
}
