import { useCallback, useEffect, useState } from 'react';

import type { SessionSource } from './session-source';

export type SessionGateState = { status: 'checking' } | { status: 'ready'; signedIn: boolean };

/** The gate state plus `signIn`, which opens the game once the server accepted the code (H7). */
export type SessionGate = SessionGateState & { signIn: () => void };

/**
 * Resolves once, at app start, whether the stored session opens the home or the welcome screen.
 * The root layout keeps the splash screen up while `checking`, so the welcome screen never
 * flashes before the home (H13).
 *
 * `signIn` flips the gate at runtime after a valid code (H7). The session itself is created and
 * stored by the server/adapter; this only tells the navigator to show the game group.
 */
export function useSessionGate(source: SessionSource): SessionGate {
  const [state, setState] = useState<SessionGateState>({ status: 'checking' });

  useEffect(() => {
    let active = true;
    source
      .getInitialRoute()
      .then((route) => {
        if (active) setState({ status: 'ready', signedIn: route === 'home' });
      })
      // Provisional until H13: an unreadable stored session opens the welcome screen.
      .catch(() => {
        if (active) setState({ status: 'ready', signedIn: false });
      });
    return () => {
      active = false;
    };
  }, [source]);

  const signIn = useCallback(() => setState({ status: 'ready', signedIn: true }), []);

  return { ...state, signIn };
}
