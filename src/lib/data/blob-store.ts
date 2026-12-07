/**
 * Minimal IndexedDB key/value store for Blobs. Used by demo mode to keep uploaded photos
 * on this device (localStorage is too small for images).
 */
const DB_NAME = "fitcheck-demo";
const STORE = "photos";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const req = fn(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export const blobStore = {
  get: (key: string) => run<Blob | undefined>("readonly", (s) => s.get(key)),
  put: (key: string, blob: Blob) => run("readwrite", (s) => s.put(blob, key)),
  delete: (key: string) => run("readwrite", (s) => s.delete(key)),
  clear: () => run("readwrite", (s) => s.clear()),
};
