import { beforeEach, describe, expect, it } from '@jest/globals';

import { auraClosePlayed, markAuraClosePlayed, resetAuraClosesPlayed } from '../aura-close-registry';

describe('aura close registry (H21)', () => {
  beforeEach(() => resetAuraClosesPlayed());

  it('starts with no close played', () => {
    expect(auraClosePlayed('m1')).toBe(false);
  });

  it('remembers a played close for its match only', () => {
    markAuraClosePlayed('m1');
    expect(auraClosePlayed('m1')).toBe(true);
    expect(auraClosePlayed('m2')).toBe(false);
  });

  it('is idempotent', () => {
    markAuraClosePlayed('m1');
    markAuraClosePlayed('m1');
    expect(auraClosePlayed('m1')).toBe(true);
  });
});
