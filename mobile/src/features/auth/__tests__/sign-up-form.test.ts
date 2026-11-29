import { describe, expect, it } from '@jest/globals';

import {
  EMAIL_ERROR,
  isValidEmail,
  isValidNickname,
  NICKNAME_ERROR,
  normalizeEmail,
  validateSignUpForm,
} from '../sign-up-form';

describe('isValidNickname', () => {
  it.each(['Lucho', 'abc', 'abcdefghijklmno', 'Juan23', '123'])('accepts %p', (nickname) => {
    expect(isValidNickname(nickname)).toBe(true);
  });

  it.each([
    ['empty', ''],
    ['too short', 'ab'],
    ['too long', 'abcdefghijklmnop'],
    ['inner space', 'Lu cho'],
    ['leading space', ' Lucho'],
    ['trailing space', 'Lucho '],
    ['accent', 'Lucía'],
    ['ñ', 'Muñeco'],
    ['hyphen', 'lu-cho'],
    ['underscore', 'lu_cho'],
    ['emoji', 'Lucho😀'],
  ])('rejects %s', (_case, nickname) => {
    expect(isValidNickname(nickname)).toBe(false);
  });
});

describe('normalizeEmail', () => {
  it('trims both ends and lowercases', () => {
    expect(normalizeEmail('  Lucho@Mail.com ')).toBe('lucho@mail.com');
  });

  it('leaves an already normalized mail unchanged', () => {
    expect(normalizeEmail('lucho@mail.com')).toBe('lucho@mail.com');
  });
});

describe('isValidEmail', () => {
  it.each(['lucho@mail.com', 'Lucho@Mail.com ', ' vos@mail.com', 'lu.cho+trivia@sub.mail.com.ar'])(
    'accepts %p',
    (email) => {
      expect(isValidEmail(email)).toBe(true);
    },
  );

  it.each([
    ['empty', ''],
    ['only spaces', '   '],
    ['no at sign', 'luchomail.com'],
    ['no domain dot', 'lucho@mail'],
    ['two at signs', 'lu@cho@mail.com'],
    ['inner space', 'lu cho@mail.com'],
    ['empty local part', '@mail.com'],
    ['empty domain label', 'lucho@mail..com'],
    ['trailing dot', 'lucho@mail.com.'],
  ])('rejects %s', (_case, email) => {
    expect(isValidEmail(email)).toBe(false);
  });
});

describe('validateSignUpForm', () => {
  it('returns the request with the nickname as typed and the mail normalized', () => {
    expect(validateSignUpForm({ nickname: 'Lucho', email: ' Lucho@Mail.com ' })).toEqual({
      valid: true,
      request: { nickname: 'Lucho', email: 'lucho@mail.com' },
    });
  });

  it('reports both errors when both fields are invalid', () => {
    expect(validateSignUpForm({ nickname: '', email: '' })).toEqual({
      valid: false,
      errors: { nickname: NICKNAME_ERROR, email: EMAIL_ERROR },
    });
  });

  it('reports only the nickname error', () => {
    expect(validateSignUpForm({ nickname: 'Lu', email: 'lucho@mail.com' })).toEqual({
      valid: false,
      errors: { nickname: NICKNAME_ERROR },
    });
  });

  it('reports only the mail error', () => {
    expect(validateSignUpForm({ nickname: 'Lucho', email: 'lucho@' })).toEqual({
      valid: false,
      errors: { email: EMAIL_ERROR },
    });
  });

  it('uses the exact copy from the story', () => {
    expect(NICKNAME_ERROR).toBe('Usá de 3 a 15 letras o números, sin espacios.');
    expect(EMAIL_ERROR).toBe('Revisá el mail, por ejemplo vos@mail.com.');
  });
});
