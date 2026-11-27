/** Where the app opens: the home when a valid session is stored, the welcome screen otherwise. */
export type InitialRoute = 'home' | 'welcome';

/**
 * Port: decides the first screen from the stored session (and, from H13 on, a pending code).
 * The server owns whether a session is still valid; the app only reads what it stored.
 */
export type SessionSource = {
  getInitialRoute(): Promise<InitialRoute>;
};
