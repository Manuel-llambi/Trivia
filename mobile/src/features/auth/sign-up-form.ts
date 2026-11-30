/**
 * Crear cuenta (H2): format checks run by the app when "Enviar código" is pressed.
 * They are a courtesy: nickname uniqueness and whether the mail already has an account are
 * decided by the server when the code is requested (H3, H4).
 */

export const NICKNAME_ERROR = 'Usá de 3 a 15 letras o números, sin espacios.';
export const EMAIL_ERROR = 'Revisá el mail, por ejemplo vos@mail.com.';

/**
 * 3 to 15 ASCII letters or digits. Accents, "ñ", hyphens, spaces and emojis are rejected
 * (story H2). The nickname is never trimmed: a leading or trailing space is an error.
 */
const NICKNAME_PATTERN = /^[A-Za-z0-9]{3,15}$/;

/**
 * Deliberately simple format check on the normalized mail: something@domain.tld, no spaces,
 * a single "@", no empty domain labels. Provisional: the MVP only says "valid format".
 */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export type SignUpValues = {
  nickname: string;
  email: string;
};

export type SignUpErrors = {
  nickname?: string;
  email?: string;
};

/** What the app will send when requesting the code (H3). */
export type SignUpRequest = {
  /** As typed by the player: uniqueness ignores case, but the nickname is shown as written. */
  nickname: string;
  /** Normalized with `normalizeEmail`. */
  email: string;
};

export type SignUpValidation =
  | { valid: true; request: SignUpRequest }
  | { valid: false; errors: SignUpErrors };

export function isValidNickname(nickname: string): boolean {
  return NICKNAME_PATTERN.test(nickname);
}

/** Trims both ends and lowercases: `Lucho@Mail.com ` and `lucho@mail.com` are the same mail. */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Checks the format after normalizing, so surrounding spaces or capitals are never an error. */
export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(normalizeEmail(email));
}

/** Validates both fields at once, so each invalid field shows its own error. */
export function validateSignUpForm(values: SignUpValues): SignUpValidation {
  const errors: SignUpErrors = {};
  if (!isValidNickname(values.nickname)) errors.nickname = NICKNAME_ERROR;
  if (!isValidEmail(values.email)) errors.email = EMAIL_ERROR;

  if (errors.nickname || errors.email) return { valid: false, errors };
  return { valid: true, request: { nickname: values.nickname, email: normalizeEmail(values.email) } };
}
