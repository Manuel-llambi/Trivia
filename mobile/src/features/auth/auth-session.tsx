import { createContext, useContext, type ReactNode } from 'react';

type AuthSession = {
  /**
   * Call after the server accepted the code (H7), with the normalized mail. The session is kept on
   * the device (H13) and the root layout's `Stack.Protected` guards flip: the sign-up / sign-in
   * screens leave the history and the navigator shows the home (its anchor).
   */
  signIn: (email: string) => void;
  /**
   * Call when a data request answers that the session no longer works (H13). The guards flip and
   * the game screens redirect to Iniciar sesión with the account mail and "Tu sesión se cerró."
   */
  closeSession: () => void;
};

const AuthSessionContext = createContext<AuthSession | null>(null);

export function AuthSessionProvider({ signIn, closeSession, children }: AuthSession & { children: ReactNode }) {
  return <AuthSessionContext.Provider value={{ signIn, closeSession }}>{children}</AuthSessionContext.Provider>;
}

export function useAuthSession(): AuthSession {
  const session = useContext(AuthSessionContext);
  if (session === null) throw new Error('useAuthSession must be used inside AuthSessionProvider');
  return session;
}
