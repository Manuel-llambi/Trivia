import { useState } from 'react';

import { showEmailHasAccount, updateEmailHasAccount, type EmailHasAccountNotice } from './email-has-account';
import { NICKNAME_TAKEN_ERROR } from './sign-up-code-request';
import { validateSignUpForm, type SignUpErrors, type SignUpValidation } from './sign-up-form';

/**
 * Crear cuenta form state (H2). Format is only checked when "Enviar código" is pressed, never while
 * typing; editing a field with an error brings it back to normal (its help reappears).
 */
export function useSignUpForm(initialEmail = '') {
  const [nickname, setNicknameValue] = useState('');
  const [email, setEmailValue] = useState(initialEmail);
  const [errors, setErrors] = useState<SignUpErrors>({});
  /** A2 (H4): normalized mail that the server reported as already registered, or `null`. */
  const [emailHasAccount, setEmailHasAccount] = useState<EmailHasAccountNotice>(null);

  const setNickname = (value: string) => {
    setNicknameValue(value);
    if (errors.nickname) setErrors((current) => ({ ...current, nickname: undefined }));
  };

  const setEmail = (value: string) => {
    setEmailValue(value);
    // A2 leaves once the normalized mail changes; editing only the nickname keeps it (H4).
    setEmailHasAccount((current) => updateEmailHasAccount(current, value));
    if (errors.email) setErrors((current) => ({ ...current, email: undefined }));
  };

  /** Validates both fields at once and shows every error; returns the outcome to the screen. */
  const validate = (): SignUpValidation => {
    const result = validateSignUpForm({ nickname, email });
    setErrors(result.valid ? {} : result.errors);
    return result;
  };

  /** Server answer (H3): the nickname is taken. Shown like a format error; editing clears it. */
  const markNicknameTaken = () => setErrors((current) => ({ ...current, nickname: NICKNAME_TAKEN_ERROR }));

  /** Server answer (H4): the mail already has an account. Both fields keep what was typed. */
  const markEmailHasAccount = (serverEmail: string) => setEmailHasAccount(showEmailHasAccount(serverEmail));

  return {
    nickname,
    email,
    errors,
    emailHasAccount,
    setNickname,
    setEmail,
    validate,
    markNicknameTaken,
    markEmailHasAccount,
  };
}
