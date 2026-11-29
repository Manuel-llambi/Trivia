import { useCallback, useEffect, useRef, useState } from 'react';

import { resolveSignInCodeRequest } from './sign-in-code-request';
import type { SignInCodeRequest, SignInCodeResult, SignInCodeSource } from './sign-in-code-source';
import { beginCodeRequest, failCodeRequest, initialCodeRequestState, type CodeRequestState } from './sign-up-code-request';

type Callbacks = {
  /** Code mailed: go to the code screen (H7). */
  onCodeSent?: (result: Extract<SignInCodeResult, { status: 'sent' }>) => void;
  /** No account uses that mail: show B2 (H6). */
  onNoAccount?: (email: string) => void;
};

/**
 * Sends "Enviar código" of Iniciar sesión through the port. One request at a time: a double tap is
 * ignored. No automatic retries; a connection failure shows the "Carga y error" block and
 * "Reintentar" sends again (same rules as `useSignUpCodeRequest`, H3).
 */
export function useSignInCodeRequest(source: SignInCodeSource, callbacks: Callbacks = {}) {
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
    (payload: SignInCodeRequest) => {
      if (inFlight.current) return;
      inFlight.current = true;
      setState(beginCodeRequest());

      source
        .requestSignInCode(payload)
        .then((result) => {
          if (!mounted.current) return;
          setState(resolveSignInCodeRequest(result).state);
          if (result.status === 'sent') callbacksRef.current.onCodeSent?.(result);
          else if (result.status === 'no-account') callbacksRef.current.onNoAccount?.(result.email);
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
