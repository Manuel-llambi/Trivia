import { describe, expect, it } from '@jest/globals';

import { showEmailHasAccount, updateEmailHasAccount } from '../email-has-account';

describe('showEmailHasAccount', () => {
  it('keeps the normalized mail that triggered A2', () => {
    expect(showEmailHasAccount(' Ya@Mail.com ')).toBe('ya@mail.com');
  });
});

describe('updateEmailHasAccount', () => {
  it('stays hidden when A2 is not visible', () => {
    expect(updateEmailHasAccount(null, 'ya@mail.com')).toBeNull();
  });

  it('stays while the normalized mail does not change', () => {
    expect(updateEmailHasAccount('ya@mail.com', 'ya@mail.com')).toBe('ya@mail.com');
  });

  it('stays when only spaces or capitals change', () => {
    expect(updateEmailHasAccount('ya@mail.com', ' YA@mail.com ')).toBe('ya@mail.com');
  });

  it('leaves as soon as the normalized mail differs', () => {
    expect(updateEmailHasAccount('ya@mail.com', 'ya@mail.co')).toBeNull();
  });

  it('leaves when the mail is erased', () => {
    expect(updateEmailHasAccount('ya@mail.com', '')).toBeNull();
  });

  it('does not come back by itself when the same mail is typed again', () => {
    const afterEdit = updateEmailHasAccount('ya@mail.com', 'ya@mail.co');
    expect(updateEmailHasAccount(afterEdit, 'ya@mail.com')).toBeNull();
  });
});
