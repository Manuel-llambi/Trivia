import { useState } from 'react';

import {
  showNoAccount,
  updateNoAccount,
  validateSignInEmail,
  type NoAccountNotice,
  type SignInValidation,
} from './sign-in-form';

/**
 * Iniciar sesión form state (H5). The format is only checked when "Enviar código" is pressed,
 * never while typing; editing the field after an error brings it back to normal (help reappears).
 */
export function useSignInForm(initialEmail = '') {
  const [email, setEmailValue] = useState(initialEmail);
  const [error, setError] = useState<string | undefined>(undefined);
  /** B2 (H6): normalized mail that the server reported as having no account, or `null`. */
  const [noAccount, setNoAccount] = useState<NoAccountNotice>(null);

  const setEmail = (value: string) => {
    setEmailValue(value);
    // B2 leaves once the normalized mail changes and does not come back by itself (H6).
    setNoAccount((current) => updateNoAccount(current, value));
    if (error) setError(undefined);
  };

  const validate = (): SignInValidation => {
    const result = validateSignInEmail(email);
    setError(result.valid ? undefined : result.error);
    return result;
  };

  /** Server answer (H6): no account uses this mail. The field keeps what was typed. */
  const markNoAccount = (serverEmail: string) => setNoAccount(showNoAccount(serverEmail));

  return { email, error, noAccount, setEmail, validate, markNoAccount };
}
