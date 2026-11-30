import { createContext, useContext, type ReactNode } from 'react';

type AuthSession = {
  /**
   * Call after the server accepted the code (H7). The root layout's `Stack.Protected` guards flip:
   * the sign-up / sign-in screens leave the history and the navigator shows the home (its anchor).
   */
  signIn: () => void;
};

const AuthSessionContext = createContext<AuthSession | null>(null);

export function AuthSessionProvider({ signIn, children }: AuthSession & { children: ReactNode }) {
  return <AuthSessionContext.Provider value={{ signIn }}>{children}</AuthSessionContext.Provider>;
}

export function useAuthSession(): AuthSession {
  const session = useContext(AuthSessionContext);
  if (session === null) throw new Error('useAuthSession must be used inside AuthSessionProvider');
  return session;
}
