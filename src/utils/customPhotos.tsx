import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

const DB_NAME = 'songkhla_custom_photos_db';
const STORE_NAME = 'photos';
const DB_VERSION = 1;

declare const __PHOTO_BUILD_ID__: string | undefined;

const PHOTO_BUILD_ID =
  typeof __PHOTO_BUILD_ID__ !== 'undefined' && __PHOTO_BUILD_ID__ ? __PHOTO_BUILD_ID__ : '';

export type CustomPhotoMap = Record<string, string>;
export type PhotoVersionMap = Record<string, number>;

// Module-level mirrors so canvas exporters can read active overrides synchronously.
let livePhotoMap: CustomPhotoMap = {};
let liveVersionMap: PhotoVersionMap = {};

function withPhotoVersion(originalPath: string, version?: number): string {
  if (!originalPath.startsWith('/src/assets/images/')) return originalPath;
  const tag = version ? String(version) : PHOTO_BUILD_ID;
  return tag ? `${originalPath}?v=${tag}` : originalPath;
}

export function resolveCustomPhotoSync(originalPath: string): string {
  if (livePhotoMap[originalPath]) return livePhotoMap[originalPath];
  return withPhotoVersion(originalPath, liveVersionMap[originalPath]);
}

function getFileName(path: string): string {
  return path.split('/').pop() || path;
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
 * so every saved project file remains a valid JPEG under the upload size limit.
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

async function savePhotoToWorkspace(
  originalPath: string,
  dataUrl: string
): Promise<{ savedToDisk: boolean; updatedAt?: number; error?: string }> {
  const filename = getFileName(originalPath);
  try {
    const res = await fetch('/api/replace-photo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename, dataUrl }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      return { savedToDisk: false, error: body?.error || 'Server rejected image.' };
    }
    const body = await res.json();
    return { savedToDisk: true, updatedAt: body.updatedAt || Date.now() };
  } catch {
    return { savedToDisk: false };
  }
}

export interface SavePhotoResult {
  savedToDisk: boolean;
  persistedLocal: boolean;
  error?: string;
}

interface CustomPhotosContextValue {
  overrides: CustomPhotoMap;
  versions: PhotoVersionMap;
  workspaceMode: boolean;
  setPhoto: (originalPath: string, file: File) => Promise<SavePhotoResult>;
  setPhotoUrl: (originalPath: string, url: string) => Promise<SavePhotoResult>;
  commitPreviewToProject: (originalPath: string) => Promise<SavePhotoResult>;
  commitAllPreviewsToProject: () => Promise<{ saved: number; failed: number }>;
  resetPhoto: (originalPath: string) => Promise<void>;
  resetAll: () => Promise<void>;
  hasOverride: (originalPath: string) => boolean;
}

const CustomPhotosContext = createContext<CustomPhotosContextValue>({
  overrides: {},
  versions: {},
  workspaceMode: false,
  setPhoto: async () => ({ savedToDisk: false, persistedLocal: false }),
  setPhotoUrl: async () => ({ savedToDisk: false, persistedLocal: false }),
  commitPreviewToProject: async () => ({ savedToDisk: false, persistedLocal: false }),
  commitAllPreviewsToProject: async () => ({ saved: 0, failed: 0 }),
  resetPhoto: async () => {},
  resetAll: async () => {},
  hasOverride: () => false,
});

export function CustomPhotosProvider({ children }: { children: React.ReactNode }) {
  const [overrides, setOverrides] = useState<CustomPhotoMap>({});
  const [versions, setVersions] = useState<PhotoVersionMap>({});
  const [workspaceMode, setWorkspaceMode] = useState<boolean>(false);

  useEffect(() => {
    let active = true;

    fetch('/api/photo-status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.mode === 'workspace') {
          setWorkspaceMode(true);
        }
      })
      .catch(() => {
        // Static production host (no API endpoint)
      });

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

  const markSavedToDisk = useCallback(async (originalPath: string, updatedAt: number) => {
    setVersions((prev) => {
      const next = { ...prev, [originalPath]: updatedAt };
      liveVersionMap = next;
      return next;
    });
    setOverrides((prev) => {
      if (!(originalPath in prev)) return prev;
      const next = { ...prev };
      delete next[originalPath];
      livePhotoMap = next;
      return next;
    });
    await deleteSavedPhoto(originalPath).catch(() => {});
  }, []);

  const setPhoto = useCallback(
    async (originalPath: string, file: File): Promise<SavePhotoResult> => {
      const dataUrl = await readAndCompressImageFile(file);

      // Update live UI immediately so the user sees instant visual feedback.
      setOverrides((prev) => {
        const next = { ...prev, [originalPath]: dataUrl };
        livePhotoMap = next;
        return next;
      });

      // Always attempt to persist directly into src/assets/images/ when running inside AI Studio.
      const result = await savePhotoToWorkspace(originalPath, dataUrl);
      if (result.savedToDisk && result.updatedAt) {
        setWorkspaceMode(true);
        await markSavedToDisk(originalPath, result.updatedAt);
        return { savedToDisk: true, persistedLocal: false };
      }

      let persistedLocal = false;
      try {
        await putSavedPhoto(originalPath, dataUrl);
        persistedLocal = true;
      } catch {
        persistedLocal = false;
      }
      return { savedToDisk: false, persistedLocal };
    },
    [markSavedToDisk]
  );

  const setPhotoUrl = useCallback(
    async (originalPath: string, url: string): Promise<SavePhotoResult> => {
      const cleaned = url.trim();
      if (!cleaned) return { savedToDisk: false, persistedLocal: false };

      setOverrides((prev) => {
        const next = { ...prev, [originalPath]: cleaned };
        livePhotoMap = next;
        return next;
      });

      let persistedLocal = false;
      try {
        await putSavedPhoto(originalPath, cleaned);
        persistedLocal = true;
      } catch {
        persistedLocal = false;
      }
      return { savedToDisk: false, persistedLocal };
    },
    []
  );

  const commitPreviewToProject = useCallback(
    async (originalPath: string): Promise<SavePhotoResult> => {
      const dataUrl = overrides[originalPath];
      if (!dataUrl || !workspaceMode || !dataUrl.startsWith('data:image/')) {
        return {
          savedToDisk: false,
          persistedLocal: Boolean(dataUrl),
          error: 'Only uploaded image files can be written to project files.',
        };
      }
      const result = await savePhotoToWorkspace(originalPath, dataUrl);
      if (result.savedToDisk && result.updatedAt) {
        await markSavedToDisk(originalPath, result.updatedAt);
        return { savedToDisk: true, persistedLocal: false };
      }
      return { savedToDisk: false, persistedLocal: true, error: result.error };
    },
    [overrides, workspaceMode, markSavedToDisk]
  );

  const commitAllPreviewsToProject = useCallback(async () => {
    let saved = 0;
    let failed = 0;
    const entries = Object.entries(overrides);
    for (const [originalPath, dataUrl] of entries) {
      if (!dataUrl.startsWith('data:image/')) {
        failed += 1;
        continue;
      }
      const result = await savePhotoToWorkspace(originalPath, dataUrl);
      if (result.savedToDisk && result.updatedAt) {
        await markSavedToDisk(originalPath, result.updatedAt);
        saved += 1;
      } else {
        failed += 1;
      }
    }
    return { saved, failed };
  }, [overrides, markSavedToDisk]);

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
      value={{
        overrides,
        versions,
        workspaceMode,
        setPhoto,
        setPhotoUrl,
        commitPreviewToProject,
        commitAllPreviewsToProject,
        resetPhoto,
        resetAll,
        hasOverride,
      }}
    >
      {children}
    </CustomPhotosContext.Provider>
  );
}

export function useCustomPhotos() {
  return useContext(CustomPhotosContext);
}

export function useCustomPhoto(originalPath: string): string {
  const { overrides, versions } = useContext(CustomPhotosContext);
  if (overrides[originalPath]) return overrides[originalPath];
  return withPhotoVersion(originalPath, versions[originalPath]);
}
