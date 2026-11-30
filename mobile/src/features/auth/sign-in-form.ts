import { showEmailHasAccount, updateEmailHasAccount } from './email-has-account';
import { EMAIL_ERROR, isValidEmail, normalizeEmail } from './sign-up-form';

/**
 * Iniciar sesión (H5): format check run by the app when "Enviar código" is pressed, arrival
 * params and the status notice slot under the Mail field. Whether the mail has an account is
 * decided by the server (B2, H6); the app only checks the format and normalizes, and reacts to
 * the server's answer.
 */

export const SIGN_IN_INFO = 'Tus partidas y tus pulsos siguen donde los dejaste.';
export const SESSION_CLOSED_NOTICE = 'Tu sesión se cerró. Entrá de nuevo con tu mail.';

/** Value of the `reason` param when the session stopped being valid (H13). */
export const SESSION_CLOSED_REASON = 'session-closed';

export type SignInValidation = { valid: true; email: string } | { valid: false; error: string };

/** Same format rule as Crear cuenta: normalized first, so spaces or capitals are never an error. */
export function validateSignInEmail(email: string): SignInValidation {
  if (!isValidEmail(email)) return { valid: false, error: EMAIL_ERROR };
  return { valid: true, email: normalizeEmail(email) };
}

export type SignInParams = {
  email?: string | string[];
  reason?: string | string[];
};

export type SignInArrival = {
  /** Prefilled mail (from A2, H4, or a closed session, H13); empty when none. */
  initialEmail: string;
  /** Arrived because the session closed (H13): shows the "sesión cerrada" notice. */
  sessionClosed: boolean;
};

/** Reads the route params defensively: repeated (array) or missing params are ignored. */
export function parseSignInParams(params: SignInParams): SignInArrival {
  return {
    initialEmail: typeof params.email === 'string' ? params.email : '',
    sessionClosed: params.reason === SESSION_CLOSED_REASON,
  };
}

/**
 * B2 (H6): the server said no account uses that mail. Same exit rule as A2 (H4): it stays only
 * while the normalized mail is the one that triggered it, and never comes back by itself.
 */
export const NO_ACCOUNT_NOTICE = 'No encontramos una cuenta con este mail.';
export const CREATE_ACCOUNT_LABEL = 'Crear cuenta';

/** Normalized mail that triggered B2 (also prefilled in Crear cuenta), or `null` when hidden. */
export type NoAccountNotice = string | null;

export function showNoAccount(email: string): NoAccountNotice {
  return showEmailHasAccount(email);
}

export function updateNoAccount(notice: NoAccountNotice, typedEmail: string): NoAccountNotice {
  return updateEmailHasAccount(notice, typedEmail);
}

/**
 * The single status slot under the Mail field (PO, C10): the informative block, the
 * "sesión cerrada" notice or B2, each replacing the block while visible. B2 wins; when it leaves,
 * the slot goes back to what it showed before (PO, 27/11/2026).
 */
export type SignInStatusNotice = 'info' | 'session-closed' | 'no-account';

export function signInStatusNotice({
  sessionClosed,
  noAccount = null,
}: {
  sessionClosed: boolean;
  noAccount?: NoAccountNotice;
}): SignInStatusNotice {
  if (noAccount !== null) return 'no-account';
  return sessionClosed ? 'session-closed' : 'info';
}
