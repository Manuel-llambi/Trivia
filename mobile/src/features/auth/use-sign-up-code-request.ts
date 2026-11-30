import { useCallback, useEffect, useRef, useState } from 'react';

import {
  beginCodeRequest,
  failCodeRequest,
  initialCodeRequestState,
  resolveCodeRequest,
  type CodeRequestState,
} from './sign-up-code-request';
import type { SignUpCodeRequest, SignUpCodeResult, SignUpCodeSource } from './sign-up-code-source';

type Callbacks = {
  /** Code mailed: go to the code screen (H7). */
  onCodeSent?: (result: Extract<SignUpCodeResult, { status: 'sent' }>) => void;
  /** The mail already has an account: show A2 (H4). */
  onEmailHasAccount?: (email: string) => void;
  /** Another player uses that nickname: field error and focus on Apodo. */
  onNicknameTaken?: () => void;
};

/**
 * Sends "Enviar código" through the port. One request at a time: a double tap is ignored.
 * No automatic retries (the DS reserves them for session actions); a connection failure shows
 * the "Carga y error" block and "Reintentar" sends again.
 */
export function useSignUpCodeRequest(source: SignUpCodeSource, callbacks: Callbacks = {}) {
  const [state, setState] = useState<CodeRequestState>(initialCodeRequestState);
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
    (payload: SignUpCodeRequest) => {
      if (inFlight.current) return;
      inFlight.current = true;
      setState(beginCodeRequest());

      source
        .requestSignUpCode(payload)
        .then((result) => {
          if (!mounted.current) return;
          const next = resolveCodeRequest(result);
          setState(next.state);
          if (result.status === 'sent') callbacksRef.current.onCodeSent?.(result);
          else if (result.status === 'email-has-account') callbacksRef.current.onEmailHasAccount?.(result.email);
          else if (result.status === 'nickname-taken') callbacksRef.current.onNicknameTaken?.();
        })
        .catch(() => {
          if (mounted.current) setState(failCodeRequest());
        })
        .finally(() => {
          inFlight.current = false;
        });
    },
    [source],
  );

  return { state, request };
}
