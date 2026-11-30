import { normalizeEmail } from './sign-up-form';

/**
 * Crear cuenta, A2 (H4): the server said the mail already has an account. Pure state rules so the
 * exit criterion (consistency report, point 13) is tested. Only the server knows whether a mail
 * exists; the app never infers it.
 */

export const EMAIL_HAS_ACCOUNT_NOTICE = 'Ya tenés una cuenta con este mail.';
export const SIGN_IN_LABEL = 'Iniciar sesión';
export const SEND_CODE_LABEL = 'Enviar código';

/**
 * The normalized mail that triggered A2, or `null` when A2 is not visible. It is also the mail
 * prefilled in Iniciar sesión (H5); the typed nickname is discarded.
 */
export type EmailHasAccountNotice = string | null;

/** Server answer A2: remember which mail triggered it (normalized again, defensively). */
export function showEmailHasAccount(email: string): EmailHasAccountNotice {
  return normalizeEmail(email);
}

/**
 * After the player edits the Mail field: A2 stays only while the normalized mail is still the one
 * that triggered it. Once it leaves it does not come back by itself, even if the same mail is
 * typed again: the caller keeps the returned `null` and a new send is needed.
 */
export function updateEmailHasAccount(notice: EmailHasAccountNotice, typedEmail: string): EmailHasAccountNotice {
  if (notice === null) return null;
  return normalizeEmail(typedEmail) === notice ? notice : null;
}
