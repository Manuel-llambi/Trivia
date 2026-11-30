import type { StartupRoute } from './startup-route';
import type { StoredSession } from './session-store';

/**
 * Port: the account session on this device (H13). The server issues, renews and voids it; the app
 * only keeps what the server issued and decides the first screen from what it stored
 * (`decideStartupRoute`), without waiting for the server.
 */
export type SessionSource = {
  /** Reads the stored session and pending code (also restoring the pending code in memory). */
  getStartupRoute(): Promise<StartupRoute>;
  /** The server accepted the code (H7): keep the session it issued. */
  storeSession(session: StoredSession): Promise<void>;
  /** The server said the session no longer works: forget it. */
  clearSession(): Promise<void>;
};
