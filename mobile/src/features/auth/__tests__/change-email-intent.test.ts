import { beforeEach, describe, expect, it } from '@jest/globals';

import { consumeEmailFocus, requestEmailFocus } from '../change-email-intent';

describe('change email intent (H11)', () => {
  beforeEach(() => {
    consumeEmailFocus();
  });

  it('asks for nothing when "Cambiar mail" was not pressed (Volver)', () => {
    expect(consumeEmailFocus()).toBe(false);
  });

  it('asks for the focus once after "Cambiar mail"', () => {
    requestEmailFocus();
    expect(consumeEmailFocus()).toBe(true);
    expect(consumeEmailFocus()).toBe(false);
  });

  it('reads two requests in a row as one', () => {
    requestEmailFocus();
    requestEmailFocus();
    expect(consumeEmailFocus()).toBe(true);
    expect(consumeEmailFocus()).toBe(false);
  });
});
