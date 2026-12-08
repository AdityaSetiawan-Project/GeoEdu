export interface RecoveryPayload {
  code?: string;
  tokenHash?: string;
  type?: string;
}

interface RecoveryEntry {
  createdAt: number;
  expiresAt: number;
  payload?: RecoveryPayload;
}

const RECOVERY_TTL_MS = 15 * 60 * 1000; // 15 menit

const globalForRecovery = globalThis as typeof globalThis & {
  __geoeduRecoveryStore?: Map<string, RecoveryEntry>;
};

function getStore(): Map<string, RecoveryEntry> {
  if (!globalForRecovery.__geoeduRecoveryStore) {
    globalForRecovery.__geoeduRecoveryStore = new Map<string, RecoveryEntry>();
  }
  return globalForRecovery.__geoeduRecoveryStore;
}

function cleanupExpired(store: Map<string, RecoveryEntry>) {
  const now = Date.now();
  store.forEach((entry, key) => {
    if (entry.expiresAt <= now) {
      store.delete(key);
    }
  });
}

export function createRecoverySession(rid: string) {
  const store = getStore();
  cleanupExpired(store);
  const now = Date.now();
  store.set(rid, {
    createdAt: now,
    expiresAt: now + RECOVERY_TTL_MS,
  });
}

export function hasRecoverySession(rid: string): boolean {
  const store = getStore();
  cleanupExpired(store);
  return store.has(rid);
}

export function storeRecoveryPayload(rid: string, payload: RecoveryPayload): boolean {
  const store = getStore();
  cleanupExpired(store);
  const entry = store.get(rid);
  if (!entry) return false;

  entry.payload = payload;
  return true;
}

export function consumeRecoveryPayload(
  rid: string
): { status: "pending" | "ready" | "expired"; payload?: RecoveryPayload } {
  const store = getStore();
  cleanupExpired(store);
  const entry = store.get(rid);
  if (!entry) {
    return { status: "expired" };
  }
  if (!entry.payload) {
    return { status: "pending" };
  }

  const payload = entry.payload;
  store.delete(rid);
  return { status: "ready", payload };
}
