import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

const DB_NAME = 'songkhla_custom_photos_db';
const STORE_NAME = 'photos';
const DB_VERSION = 1;

export type CustomPhotoMap = Record<string, string>;

// Module-level mirror so canvas exporters can read active overrides synchronously.
let livePhotoMap: CustomPhotoMap = {};

export function resolveCustomPhotoSync(originalPath: string): string {
  return livePhotoMap[originalPath] || originalPath;
}

function withTimeout<T>(promise: Promise<T>, ms = 2500): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error('Storage timeout')), ms);
    promise.then(
      (value) => {
        window.clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        window.clearTimeout(timer);
        reject(err);
      }
    );
  });
}

function openPhotoDb(): Promise<IDBDatabase> {
  return withTimeout(
    new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      try {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error('Failed to open photo database'));
        req.onblocked = () => reject(new Error('Photo database blocked'));
      } catch (err) {
        reject(err);
      }
    })
  );
}

async function readAllSavedPhotos(): Promise<CustomPhotoMap> {
  const db = await openPhotoDb();
  return withTimeout(
    new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const result: CustomPhotoMap = {};
      const cursorReq = store.openCursor();
      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result;
        if (cursor) {
          if (typeof cursor.key === 'string' && typeof cursor.value === 'string') {
            result[cursor.key] = cursor.value;
          }
          cursor.continue();
        } else {
          resolve(result);
        }
      };
      cursorReq.onerror = () => reject(cursorReq.error);
    })
  );
}

async function putSavedPhoto(key: string, dataUrl: string): Promise<void> {
  const db = await openPhotoDb();
  return withTimeout(
    new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(dataUrl, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    })
  );
}

async function deleteSavedPhoto(key: string): Promise<void> {
  const db = await openPhotoDb();
  return withTimeout(
    new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    })
  );
}

async function clearSavedPhotos(): Promise<void> {
  const db = await openPhotoDb();
  return withTimeout(
    new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    })
  );
}

/**
 * Downscales large uploaded photos cleanly to JPEG data URLs (max 1600px on the long edge)
 * while falling back to the raw data URL if canvas re-encoding fails.
 */
function readAndCompressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected file'));
    reader.onload = () => {
      const rawUrl = String(reader.result || '');
      if (!rawUrl) {
        reject(new Error('Selected file was empty'));
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(rawUrl);
      img.onload = () => {
        try {
          const maxSide = 1600;
          let { width, height } = img;
          if (!width || !height) {
            resolve(rawUrl);
            return;
          }
          if (width > maxSide || height > maxSide) {
            const scale = maxSide / Math.max(width, height);
            width = Math.round(width * scale);
            height = Math.round(height * scale);
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.88));
        } catch {
          resolve(rawUrl);
        }
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

interface CustomPhotosContextValue {
  overrides: CustomPhotoMap;
  setPhoto: (originalPath: string, file: File) => Promise<boolean>;
  setPhotoUrl: (originalPath: string, url: string) => Promise<boolean>;
  resetPhoto: (originalPath: string) => Promise<void>;
  resetAll: () => Promise<void>;
  hasOverride: (originalPath: string) => boolean;
}

const CustomPhotosContext = createContext<CustomPhotosContextValue>({
  overrides: {},
  setPhoto: async () => false,
  setPhotoUrl: async () => false,
  resetPhoto: async () => {},
  resetAll: async () => {},
  hasOverride: () => false,
});

export function CustomPhotosProvider({ children }: { children: React.ReactNode }) {
  const [overrides, setOverrides] = useState<CustomPhotoMap>({});

  useEffect(() => {
    let active = true;
    readAllSavedPhotos()
      .then((saved) => {
        if (!active) return;
        livePhotoMap = saved;
        setOverrides(saved);
      })
      .catch(() => {
        // Ignore storage errors in restricted browsing modes
      });
    return () => {
      active = false;
    };
  }, []);

  const applyAndPersist = useCallback(async (originalPath: string, value: string): Promise<boolean> => {
    // Update live UI immediately so the user never gets stuck waiting on storage.
    setOverrides((prev) => {
      const next = { ...prev, [originalPath]: value };
      livePhotoMap = next;
      return next;
    });
    try {
      await putSavedPhoto(originalPath, value);
      return true;
    } catch {
      return false;
    }
  }, []);

  const setPhoto = useCallback(
    async (originalPath: string, file: File): Promise<boolean> => {
      const dataUrl = await readAndCompressImageFile(file);
      return applyAndPersist(originalPath, dataUrl);
    },
    [applyAndPersist]
  );

  const setPhotoUrl = useCallback(
    async (originalPath: string, url: string): Promise<boolean> => {
      const cleaned = url.trim();
      if (!cleaned) return false;
      return applyAndPersist(originalPath, cleaned);
    },
    [applyAndPersist]
  );

  const resetPhoto = useCallback(async (originalPath: string) => {
    setOverrides((prev) => {
      const next = { ...prev };
      delete next[originalPath];
      livePhotoMap = next;
      return next;
    });
    await deleteSavedPhoto(originalPath).catch(() => {});
  }, []);

  const resetAll = useCallback(async () => {
    livePhotoMap = {};
    setOverrides({});
    await clearSavedPhotos().catch(() => {});
  }, []);

  const hasOverride = useCallback(
    (originalPath: string) => Boolean(overrides[originalPath]),
    [overrides]
  );

  return (
    <CustomPhotosContext.Provider
      value={{ overrides, setPhoto, setPhotoUrl, resetPhoto, resetAll, hasOverride }}
    >
      {children}
    </CustomPhotosContext.Provider>
  );
}

export function useCustomPhotos() {
  return useContext(CustomPhotosContext);
}

export function useCustomPhoto(originalPath: string): string {
  const { overrides } = useContext(CustomPhotosContext);
  return overrides[originalPath] || originalPath;
}
