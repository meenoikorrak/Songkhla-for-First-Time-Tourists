import { useEffect, useState } from 'react';
import { Volume2, Square } from 'lucide-react';
import { isSpeechSupported, speakEnglish, subscribeSpeechState } from '../utils/speech';

interface AudioNarratorButtonProps {
  id: string;
  text: string;
  audioSrc?: string;
  label?: string;
  stopLabel?: string;
  rate?: number;
  variant?: 'solid' | 'outline' | 'subtle';
  className?: string;
}

export function AudioNarratorButton({
  id,
  text,
  audioSrc,
  label = 'Listen',
  stopLabel = 'Stop',
  rate = 0.94,
  variant = 'outline',
  className = '',
}: AudioNarratorButtonProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const supported = isSpeechSupported();

  useEffect(() => {
    return subscribeSpeechState(setActiveId);
  }, []);

  if (!supported) return null;

  const isPlaying = activeId === id;

  const baseStyles =
    'inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-md px-3.5 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#145a52] cursor-pointer';

  const variants = {
    solid: isPlaying
      ? 'bg-[#9c3d28] text-white hover:bg-[#823220]'
      : 'bg-[#145a52] text-white hover:bg-[#0e433d]',
    outline: isPlaying
      ? 'border border-[#9c3d28] bg-[#f6e6e1] text-[#7c2e1d]'
      : 'border border-[#d9c5a6] bg-[#fffdf8] text-[#2b2118] hover:border-[#145a52] hover:text-[#145a52]',
    subtle: isPlaying
      ? 'bg-[#f6e6e1] text-[#7c2e1d]'
      : 'bg-[#f3e8d6] text-[#2b2118] hover:bg-[#e2efec] hover:text-[#145a52]',
  };

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        speakEnglish(text, id, { rate, audioSrc });
      }}
      className={`${baseStyles} ${variants[variant]} ${className}`}
      aria-pressed={isPlaying}
    >
      {isPlaying ? (
        <Square className="w-3.5 h-3.5 fill-current" strokeWidth={1.8} />
      ) : (
        <Volume2 className="w-3.5 h-3.5" strokeWidth={1.8} />
      )}
      <span>{isPlaying ? stopLabel : label}</span>
    </button>
  );
}
