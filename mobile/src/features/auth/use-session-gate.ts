import { useEffect, useState } from 'react';

import type { SessionSource } from './session-source';

export type SessionGateState = { status: 'checking' } | { status: 'ready'; signedIn: boolean };

/**
 * Resolves once, at app start, whether the stored session opens the home or the welcome screen.
 * The root layout keeps the splash screen up while `checking`, so the welcome screen never
 * flashes before the home (H13).
 */
export function useSessionGate(source: SessionSource): SessionGateState {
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

  return state;
}
