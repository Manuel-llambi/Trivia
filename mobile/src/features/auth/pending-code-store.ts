import type { PendingCode } from './pending-code';

/**
 * Port: where the pending code survives closing the app (H13). It holds no secret (mail, form,
 * nickname, server times and the last attempts the server reported), so a plain local store fits.
 */
export interface PendingCodeStore {
  /** `null` when nothing is stored or the stored data cannot be read. */
  load(): Promise<PendingCode | null>;
  save(pending: PendingCode): Promise<void>;
  clear(): Promise<void>;
}
