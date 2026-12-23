type SpeechListener = (activeId: string | null) => void;

const listeners = new Set<SpeechListener>();
let currentActiveId: string | null = null;
let activeAudioEl: HTMLAudioElement | null = null;

function notify() {
  listeners.forEach((fn) => fn(currentActiveId));
}

export function subscribeSpeechState(listener: SpeechListener): () => void {
  listeners.add(listener);
  listener(currentActiveId);
  return () => {
    listeners.delete(listener);
  };
}

export function getActiveSpeechId(): string | null {
  return currentActiveId;
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && ('Audio' in window || 'speechSynthesis' in window);
}

export function stopNarration(): void {
  if (activeAudioEl) {
    activeAudioEl.pause();
    activeAudioEl.currentTime = 0;
    activeAudioEl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  currentActiveId = null;
  notify();
}

function playFallbackTts(
  text: string,
  id: string,
  options?: { rate?: number; onEnd?: () => void }
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    currentActiveId = null;
    notify();
    return false;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  const preferredVoice =
    voices.find((v) => v.lang === 'en-GB' && /natural|google|samantha|daniel|serena/i.test(v.name)) ||
    voices.find((v) => v.lang === 'en-US' && /natural|google|samantha|aria|jenny/i.test(v.name)) ||
    voices.find((v) => v.lang.startsWith('en-GB')) ||
    voices.find((v) => v.lang.startsWith('en-US')) ||
    voices.find((v) => v.lang.startsWith('en'));

  if (preferredVoice) {
    utterance.voice = preferredVoice;
  }

  utterance.lang = preferredVoice?.lang || 'en-US';
  utterance.rate = options?.rate ?? 0.94;
  utterance.pitch = 1.0;

  currentActiveId = id;
  notify();

  utterance.onend = () => {
    if (currentActiveId === id) {
      currentActiveId = null;
      notify();
      options?.onEnd?.();
    }
  };

  utterance.onerror = () => {
    if (currentActiveId === id) {
      currentActiveId = null;
      notify();
    }
  };

  window.speechSynthesis.speak(utterance);
  return true;
}

/**
 * Plays a real recorded human voice file when `audioSrc` is provided (e.g. "/audio/old-town.mp3").
 * Falls back cleanly to browser Web Speech narration if no custom recording exists or fails to load.
 */
export function speakEnglish(
  text: string,
  id: string,
  options?: { rate?: number; audioSrc?: string; onEnd?: () => void }
): boolean {
  // Toggle off if the same item is already playing
  if (currentActiveId === id) {
    stopNarration();
    return false;
  }

  stopNarration();

  if (options?.audioSrc && typeof window !== 'undefined' && 'Audio' in window) {
    const audio = new Audio(options.audioSrc);
    audio.playbackRate = options.rate && options.rate < 0.85 ? options.rate : 1;
    activeAudioEl = audio;
    currentActiveId = id;
    notify();

    audio.onended = () => {
      if (activeAudioEl === audio) {
        activeAudioEl = null;
        currentActiveId = null;
        notify();
        options.onEnd?.();
      }
    };

    audio.onerror = () => {
      if (activeAudioEl === audio) {
        activeAudioEl = null;
        playFallbackTts(text, id, { rate: options.rate, onEnd: options.onEnd });
      }
    };

    audio.play().catch(() => {
      if (activeAudioEl === audio) {
        activeAudioEl = null;
        playFallbackTts(text, id, { rate: options.rate, onEnd: options.onEnd });
      }
    });

    return true;
  }

  return playFallbackTts(text, id, { rate: options?.rate, onEnd: options?.onEnd });
}
