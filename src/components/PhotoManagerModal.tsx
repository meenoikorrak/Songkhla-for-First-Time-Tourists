import { useEffect, useState } from 'react';
import { Check, HardDriveUpload, ImagePlus, Link2, RotateCcw, Trash2, X } from 'lucide-react';
import {
  ATTRACTIONS,
  CULTURE_ITEMS,
  LOCAL_FOODS,
} from '../data/songkhlaData';
import { useCustomPhotos } from '../utils/customPhotos';

interface PhotoSlot {
  path: string;
  label: string;
  note?: string;
}

interface PhotoGroup {
  title: string;
  slots: PhotoSlot[];
}

function buildPhotoGroups(): PhotoGroup[] {
  const attractionSlots: PhotoSlot[] = ATTRACTIONS.map((place) => ({
    path: place.image,
    label: place.nameEn,
    note: place.id === 'samila-beach' ? 'Also used as the Hero banner' : undefined,
  }));

  const foodSlots: PhotoSlot[] = [];
  for (const dish of LOCAL_FOODS) {
    if (dish.secondaryImage) {
      foodSlots.push({
        path: dish.image,
        label: 'Traditional Ice Cream (Left)',
        note: 'Split frame — left half',
      });
      foodSlots.push({
        path: dish.secondaryImage,
        label: 'Charcoal Egg Cake (Right)',
        note: 'Split frame — right half',
      });
    } else {
      foodSlots.push({
        path: dish.image,
        label: dish.nameEn,
      });
    }
  }

  const cultureSlots: PhotoSlot[] = CULTURE_ITEMS.map((item) => ({
    path: item.image,
    label: item.titleEn,
  }));

  return [
    { title: 'Hero & Attractions (5 Photos)', slots: attractionSlots },
    { title: 'Local Food (7 Photos)', slots: foodSlots },
    { title: 'Culture & Traditions (4 Photos)', slots: cultureSlots },
  ];
}

function getFileName(path: string) {
  return path.split('/').pop() || path;
}

function isLikelyImageFile(file: File): boolean {
  if (file.type && file.type.startsWith('image/')) return true;
  return /\.(jpe?g|png|webp|gif|bmp|avif|heic|heif)$/i.test(file.name);
}

interface PhotoManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PhotoManagerModal({ isOpen, onClose }: PhotoManagerModalProps) {
  const {
    overrides,
    versions,
    workspaceMode,
    setPhoto,
    setPhotoUrl,
    commitAllPreviewsToProject,
    resetPhoto,
    resetAll,
  } = useCustomPhotos();
  const [busyPath, setBusyPath] = useState<string | null>(null);
  const [committingAll, setCommittingAll] = useState(false);
  const [dragOverPath, setDragOverPath] = useState<string | null>(null);
  const [urlEditorPath, setUrlEditorPath] = useState<string | null>(null);
  const [urlInput, setUrlInput] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const groups = buildPhotoGroups();
  const customEntries = Object.entries(overrides);
  const customCount = customEntries.length;
  const uploadablePreviewCount = customEntries.filter(([, value]) =>
    value.startsWith('data:image/')
  ).length;
  const savedToDiskCount = Object.keys(versions).length;

  const applyFile = async (slot: PhotoSlot, file: File) => {
    if (!isLikelyImageFile(file)) {
      setStatusMsg({
        type: 'error',
        text: 'Please choose an image file (JPG, PNG, or WebP).',
      });
      return;
    }
    setBusyPath(slot.path);
    setStatusMsg(null);
    try {
      const result = await setPhoto(slot.path, file);
      if (result.savedToDisk) {
        setStatusMsg({
          type: 'ok',
          text: `Saved "${slot.label}" into project files (${getFileName(slot.path)}). Click Publish to update the shared link.`,
        });
      } else if (result.persistedLocal) {
        setStatusMsg({
          type: 'ok',
          text: `Updated "${slot.label}" for preview in this browser only.`,
        });
      } else {
        setStatusMsg({
          type: 'ok',
          text: `Updated "${slot.label}" for this session only.`,
        });
      }
    } catch {
      setStatusMsg({
        type: 'error',
        text: 'Could not read that image. Please try another file.',
      });
    } finally {
      setBusyPath(null);
    }
  };

  const handleApplyUrl = async (slot: PhotoSlot) => {
    const trimmed = urlInput.trim();
    if (!/^https?:\/\//i.test(trimmed)) {
      setStatusMsg({
        type: 'error',
        text: 'Please enter a valid image URL starting with http:// or https://',
      });
      return;
    }
    setBusyPath(slot.path);
    setStatusMsg(null);
    try {
      await setPhotoUrl(slot.path, trimmed);
      setUrlEditorPath(null);
      setUrlInput('');
      setStatusMsg({
        type: 'ok',
        text: `Updated "${slot.label}" for preview in this browser. To include it in the shared link, upload the image file instead.`,
      });
    } finally {
      setBusyPath(null);
    }
  };

  const handleCommitAll = async () => {
    setCommittingAll(true);
    setStatusMsg(null);
    try {
      const { saved, failed } = await commitAllPreviewsToProject();
      if (saved > 0) {
        setStatusMsg({
          type: 'ok',
          text: `Saved ${saved} ${saved === 1 ? 'photo' : 'photos'} into project files! Click Publish to update the shared link.${
            failed > 0 ? ` (${failed} link-based preview skipped)` : ''
          }`,
        });
      } else {
        setStatusMsg({
          type: 'error',
          text: 'Could not save preview photos. Please upload the image files directly.',
        });
      }
    } finally {
      setCommittingAll(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b2118]/65 backdrop-blur-xs p-3 sm:p-6 no-print"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="photo-manager-title"
    >
      <div
        className="w-full max-w-5xl max-h-[90vh] flex flex-col bg-[#fcf7ee] border border-[#d9c5a6] rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#d9c5a6] bg-[#f3e8d6]/60 flex items-start justify-between gap-4 shrink-0">
          <div>
            <h2
              id="photo-manager-title"
              className="font-display text-xl sm:text-2xl font-semibold text-[#2b2118]"
            >
              Change Photos
            </h2>
            {workspaceMode ? (
              <p className="text-xs sm:text-sm text-[#145a52] mt-1">
                Uploads here overwrite the real files in <strong>src/assets/images/</strong>. When you finish changing photos, click <strong>Publish</strong> once so everyone opening the shared link sees the updated photos automatically.
              </p>
            ) : (
              <p className="text-xs sm:text-sm text-[#9c3d28] mt-1">
                You are viewing the published link. Photos uploaded here only appear on this device. To update photos for everyone, open this project inside <strong>AI Studio → Settings → Change Photos</strong>, then click <strong>Publish</strong>.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#665340] hover:text-[#2b2118] rounded-md cursor-pointer shrink-0"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" strokeWidth={1.8} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {workspaceMode && uploadablePreviewCount > 0 && (
            <div className="px-4 py-3.5 rounded-xl border border-[#a86e18]/40 bg-[#a86e18]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-sm text-[#2b2118]">
                Found <strong>{uploadablePreviewCount}</strong> preview{' '}
                {uploadablePreviewCount === 1 ? 'photo' : 'photos'} saved only in this browser.
                Save them into the project so they show up on the shared link!
              </p>
              <button
                type="button"
                onClick={() => void handleCommitAll()}
                disabled={committingAll}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold bg-[#9c3d28] text-white rounded-md hover:bg-[#823220] transition-colors cursor-pointer shrink-0 disabled:opacity-60"
              >
                <HardDriveUpload className="w-4 h-4" strokeWidth={1.8} />
                <span>{committingAll ? 'Saving...' : 'Save to Project Files'}</span>
              </button>
            </div>
          )}

          {statusMsg && (
            <div
              className={`px-4 py-3 rounded-lg border text-sm flex items-center gap-2 ${
                statusMsg.type === 'ok'
                  ? 'border-[#145a52]/35 bg-[#145a52]/10 text-[#145a52]'
                  : 'border-[#9c3d28]/40 bg-[#9c3d28]/10 text-[#9c3d28]'
              }`}
            >
              {statusMsg.type === 'ok' && <Check className="w-4 h-4 shrink-0" strokeWidth={2} />}
              <span>{statusMsg.text}</span>
            </div>
          )}

          {groups.map((group) => (
            <div key={group.title}>
              <h3 className="text-sm font-semibold text-[#9c3d28] mb-3">{group.title}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {group.slots.map((slot) => {
                  const isCustom = Boolean(overrides[slot.path]);
                  const isSavedDisk = Boolean(versions[slot.path]) && !isCustom;
                  const previewSrc =
                    overrides[slot.path] ||
                    (versions[slot.path] ? `${slot.path}?v=${versions[slot.path]}` : slot.path);
                  const isBusy = busyPath === slot.path;
                  const isDragOver = dragOverPath === slot.path;
                  const isEditingUrl = urlEditorPath === slot.path;

                  return (
                    <div
                      key={slot.path}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragOverPath(slot.path);
                      }}
                      onDragLeave={() => {
                        setDragOverPath((curr) => (curr === slot.path ? null : curr));
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragOverPath(null);
                        const droppedFile = e.dataTransfer.files?.[0];
                        if (droppedFile) {
                          void applyFile(slot, droppedFile);
                        }
                      }}
                      className={`bg-[#fffdf8] border rounded-xl overflow-hidden flex flex-col transition-colors ${
                        isDragOver
                          ? 'border-[#145a52] ring-2 ring-[#145a52]/40'
                          : isSavedDisk || isCustom
                          ? 'border-[#145a52]'
                          : 'border-[#d9c5a6]'
                      }`}
                    >
                      <div className="relative aspect-[4/3] w-full bg-[#ede0c9] overflow-hidden">
                        <img
                          src={previewSrc}
                          alt={slot.label}
                          className="w-full h-full object-cover"
                        />
                        {isSavedDisk && (
                          <span className="absolute top-2 right-2 px-2 py-0.5 rounded text-[11px] font-semibold bg-[#145a52] text-white shadow-xs">
                            Saved
                          </span>
                        )}
                        {isCustom && (
                          <span className="absolute top-2 right-2 px-2 py-0.5 rounded text-[11px] font-semibold bg-[#a86e18] text-white shadow-xs">
                            Browser Only
                          </span>
                        )}
                        {isDragOver && (
                          <div className="absolute inset-0 bg-[#145a52]/75 text-white flex items-center justify-center text-sm font-semibold">
                            Drop image here
                          </div>
                        )}
                      </div>

                      <div className="p-3.5 flex flex-col justify-between gap-3 flex-1">
                        <div>
                          <p className="text-sm font-semibold text-[#2b2118] leading-snug">
                            {slot.label}
                          </p>
                          {slot.note && (
                            <p className="text-[11px] text-[#a86e18] mt-0.5">{slot.note}</p>
                          )}
                          <p className="text-[11px] font-mono text-[#665340] mt-1 break-all">
                            {getFileName(slot.path)}
                          </p>
                        </div>

                        {isEditingUrl ? (
                          <div className="space-y-2">
                            <input
                              type="url"
                              value={urlInput}
                              onChange={(e) => setUrlInput(e.target.value)}
                              placeholder="https://example.com/photo.jpg"
                              className="w-full px-2.5 py-1.5 text-xs bg-[#fcf7ee] border border-[#d9c5a6] rounded-md text-[#2b2118] focus:outline-none focus:border-[#145a52]"
                              autoFocus
                            />
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => void handleApplyUrl(slot)}
                                disabled={isBusy}
                                className="flex-1 px-2.5 py-1.5 text-xs font-medium bg-[#145a52] text-white rounded-md hover:bg-[#0e433d] cursor-pointer disabled:opacity-60"
                              >
                                Apply Link
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setUrlEditorPath(null);
                                  setUrlInput('');
                                }}
                                className="px-2.5 py-1.5 text-xs text-[#665340] border border-[#d9c5a6] rounded-md hover:text-[#2b2118] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <label
                              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#145a52] text-white rounded-md hover:bg-[#0e433d] transition-colors cursor-pointer ${
                                isBusy ? 'opacity-60 pointer-events-none' : ''
                              }`}
                            >
                              <ImagePlus className="w-3.5 h-3.5" strokeWidth={1.8} />
                              <span>{isBusy ? 'Saving...' : 'Upload Photo'}</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="sr-only"
                                onChange={(e) => {
                                  const picked = e.target.files?.[0];
                                  e.target.value = '';
                                  if (picked) {
                                    void applyFile(slot, picked);
                                  }
                                }}
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                setUrlEditorPath(slot.path);
                                setUrlInput('');
                                setStatusMsg(null);
                              }}
                              className="inline-flex items-center justify-center p-2 text-[#665340] border border-[#d9c5a6] bg-[#fcf7ee] rounded-md hover:text-[#145a52] hover:border-[#145a52] transition-colors cursor-pointer"
                              title="Paste image URL (browser preview)"
                              aria-label={`Paste image URL for ${slot.label}`}
                            >
                              <Link2 className="w-3.5 h-3.5" strokeWidth={1.8} />
                            </button>
                            {isCustom && (
                              <button
                                type="button"
                                onClick={() => void resetPhoto(slot.path)}
                                className="inline-flex items-center justify-center p-2 text-[#665340] border border-[#d9c5a6] bg-[#fcf7ee] rounded-md hover:text-[#9c3d28] hover:border-[#9c3d28] transition-colors cursor-pointer"
                                title="Clear browser preview"
                                aria-label={`Clear preview for ${slot.label}`}
                              >
                                <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.8} />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="px-6 py-4 border-t border-[#d9c5a6] bg-[#f3e8d6]/60 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <p className="text-xs text-[#665340]">
            {savedToDiskCount > 0
              ? `${savedToDiskCount} ${savedToDiskCount === 1 ? 'photo' : 'photos'} saved into project files`
              : customCount > 0
              ? `${customCount} browser-only preview ${customCount === 1 ? 'photo' : 'photos'}`
              : 'All photos loaded from project files'}
          </p>
          <div className="flex items-center gap-2.5">
            {customCount > 0 && (
              <button
                type="button"
                onClick={() => void resetAll()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#9c3d28] border border-[#9c3d28]/40 bg-[#fffdf8] rounded-md hover:bg-[#9c3d28] hover:text-white transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.8} />
                <span>Clear Browser Previews</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 text-xs font-medium bg-[#145a52] text-white rounded-md hover:bg-[#0e433d] transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
