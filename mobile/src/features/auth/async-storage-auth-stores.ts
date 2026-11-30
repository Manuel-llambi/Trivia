import AsyncStorage from '@react-native-async-storage/async-storage';

import { parsePendingCode, serializePendingCode } from './pending-code';
import type { PendingCodeStore } from './pending-code-store';
import { parseStoredSession, serializeStoredSession, type SessionStore } from './session-store';

/**
 * Local adapters of the H13 stores on `AsyncStorage` (frontend-only phase). Neither holds a secret:
 * the session is a marker plus the account mail, with no token (see `session-store.ts`).
 * Reinstalling the app empties `AsyncStorage`, so a reinstalled app opens Entrada.
 */
const SESSION_KEY = 'auth/session';
const PENDING_CODE_KEY = 'auth/pending-code';

export const asyncStorageSessionStore: SessionStore = {
  load: async () => parseStoredSession(await AsyncStorage.getItem(SESSION_KEY)),
  save: (session) => AsyncStorage.setItem(SESSION_KEY, serializeStoredSession(session)),
  clear: () => AsyncStorage.removeItem(SESSION_KEY),
};

export const asyncStoragePendingCodeStore: PendingCodeStore = {
  load: async () => parsePendingCode(await AsyncStorage.getItem(PENDING_CODE_KEY)),
  save: (pending) => AsyncStorage.setItem(PENDING_CODE_KEY, serializePendingCode(pending)),
  clear: () => AsyncStorage.removeItem(PENDING_CODE_KEY),
};
