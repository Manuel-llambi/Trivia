import { useCallback, useEffect, useRef, useState } from 'react';

import type { SessionSource } from './session-source';
import type { StoredSession } from './session-store';
import type { SignedOutDestination, StartupRoute } from './startup-route';

export type SessionGateState =
  | { status: 'checking' }
  | {
      status: 'ready';
      /** The account session kept on the device, or `null` without one. */
      session: StoredSession | null;
      /** First screen while there is no session (Entrada, resumed Código or Iniciar sesión). */
      signedOut: SignedOutDestination;
    };

/**
 * The gate state plus its two runtime changes:
 * - `signIn(email)`: the server accepted the code (H7); keeps the session it issued.
 * - `closeSession()`: the server said the session no longer works (H13).
 */
export type SessionGate = SessionGateState & {
  signIn: (email: string) => void;
  closeSession: () => void;
};

const WELCOME: SignedOutDestination = { kind: 'welcome' };

function readyFor(route: StartupRoute): SessionGateState {
  switch (route.kind) {
    case 'home':
      return { status: 'ready', session: route.session, signedOut: WELCOME };
    case 'code':
      return { status: 'ready', session: null, signedOut: { kind: 'code', pending: route.pending } };
    case 'welcome':
      return { status: 'ready', session: null, signedOut: WELCOME };
  }
}

/**
 * Resolves once, at app start, which screen opens (H13: Inicio, resumed Código or Entrada). The root
 * layout keeps the splash screen up while `checking`, so the welcome screen never flashes.
 *
 * Writes to the device are fire-and-forget: a failed write only loses the state after closing the
 * app, never the current screen.
 */
export function useSessionGate(source: SessionSource): SessionGate {
  const [state, setState] = useState<SessionGateState>({ status: 'checking' });
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  });

  useEffect(() => {
    let active = true;
    source
      .getStartupRoute()
      .then((route) => {
        if (active) setState(readyFor(route));
      })
      // Nothing readable on the device: Entrada, like a fresh install.
      .catch(() => {
        if (active) setState(readyFor({ kind: 'welcome' }));
      });
    return () => {
      active = false;
    };
  }, [source]);

  const signIn = useCallback(
    (email: string) => {
      const session = { email };
      source.storeSession(session).catch(() => {});
      setState({ status: 'ready', session, signedOut: WELCOME });
    },
    [source],
  );

  const closeSession = useCallback(() => {
    const current = stateRef.current;
    // Several requests may answer "closed" at once: only the first one changes anything.
    if (current.status !== 'ready' || current.session === null) return;
    source.clearSession().catch(() => {});
    setState({ status: 'ready', session: null, signedOut: { kind: 'session-closed', email: current.session.email } });
  }, [source]);

  return { ...state, signIn, closeSession };
}
