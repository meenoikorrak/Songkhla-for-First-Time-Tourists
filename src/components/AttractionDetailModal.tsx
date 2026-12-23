import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Clock, ExternalLink, MapPin, Navigation, Volume2, X } from 'lucide-react';
import { Attraction } from '../data/songkhlaData';
import { SafeImage } from './SafeImage';
import { AudioNarratorButton } from './AudioNarratorButton';
import { speakEnglish, stopNarration } from '../utils/speech';

interface AttractionDetailModalProps {
  attraction: Attraction | null;
  onClose: () => void;
}

export function AttractionDetailModal({ attraction, onClose }: AttractionDetailModalProps) {
  const [qrUrl, setQrUrl] = useState('');
  const [speechRate, setSpeechRate] = useState<number>(0.94);

  useEffect(() => {
    if (!attraction) return;
    let active = true;
    QRCode.toDataURL(attraction.directionsUrl, {
      width: 240,
      margin: 2,
      color: { dark: '#145a52', light: '#FFFFFF' },
    }).then((url) => {
      if (active) setQrUrl(url);
    });

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopNarration();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';

    return () => {
      active = false;
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [attraction, onClose]);

  if (!attraction) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b2118]/60 backdrop-blur-xs p-4 sm:p-6 overflow-y-auto"
      onClick={() => {
        stopNarration();
        onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="attraction-modal-title"
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#fcf7ee] border border-[#d9c5a6] rounded-xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => {
            stopNarration();
            onClose();
          }}
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-[#fffdf8]/95 border border-[#d9c5a6] flex items-center justify-center text-[#2b2118] hover:bg-[#145a52] hover:text-white transition-colors cursor-pointer"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" strokeWidth={1.8} />
        </button>

        <div className="relative h-64 sm:h-80 w-full bg-[#2f5b6b] overflow-hidden">
          <SafeImage
            src={attraction.image}
            alt={attraction.nameEn}
            className={`w-full h-full ${
              attraction.imageFit === 'contain' ? 'object-contain' : 'object-cover'
            }`}
            fallbackTitle={attraction.nameEn}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1f160f]/80 via-[#1f160f]/30 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 text-white">
            <p className="text-xs font-medium text-[#f5dfb3] mb-1">
              {attraction.order} · {attraction.categoryLabelEn}
            </p>
            <h2
              id="attraction-modal-title"
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight"
            >
              {attraction.nameEn}
            </h2>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-8">
          {/* Audio Narration Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#f3e8d6] rounded-lg p-4 border border-[#e3d2b6]">
            <div>
              <p className="text-sm font-semibold text-[#2b2118]">English Audio Guide</p>
              <p className="text-xs text-[#665340] mt-0.5">
                Choose playback speed to listen comfortably while exploring.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <div className="inline-flex items-center bg-[#fffdf8] border border-[#d9c5a6] rounded-md p-0.5">
                <button
                  type="button"
                  onClick={() => setSpeechRate(0.78)}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                    speechRate < 0.85 ? 'bg-[#145a52] text-white' : 'text-[#665340]'
                  }`}
                >
                  Slow
                </button>
                <button
                  type="button"
                  onClick={() => setSpeechRate(0.94)}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                    speechRate >= 0.85 ? 'bg-[#145a52] text-white' : 'text-[#665340]'
                  }`}
                >
                  Normal
                </button>
              </div>
              <AudioNarratorButton
                id={`modal-${attraction.id}`}
                text={attraction.narrationEn}
                audioSrc={attraction.audioSrc}
                label="Play Audio"
                stopLabel="Stop"
                rate={speechRate}
                variant="solid"
              />
            </div>
          </div>

          {/* Story */}
          <div className="pb-8 border-b border-[#d9c5a6] space-y-4">
            <p className="text-xs font-semibold text-[#145a52]">About This Landmark</p>
            <p className="text-sm sm:text-base text-[#2b2118] leading-relaxed">
              {attraction.fullDescEn}
            </p>
            <div className="pt-3 border-t border-[#eadbc3] flex flex-col sm:flex-row sm:items-center gap-x-8 gap-y-2 text-xs text-[#665340]">
              <p><strong className="text-[#2b2118]">Highlights:</strong> {attraction.highlightsEn.join(' · ')}</p>
              <p><strong className="text-[#2b2118]">Best Time:</strong> {attraction.bestTimeEn}</p>
            </div>
          </div>

          {/* Vocabulary */}
          <div className="pb-8 border-b border-[#d9c5a6]">
            <p className="text-xs font-semibold text-[#145a52] mb-3">
              Key Vocabulary (click any card to hear pronunciation)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {attraction.vocab.map((item) => (
                <button
                  key={item.word}
                  type="button"
                  onClick={() => speakEnglish(item.word, `vocab-${attraction.id}-${item.word}`, { rate: 0.85 })}
                  className="text-left p-3.5 bg-[#fffdf8] border border-[#d9c5a6] rounded-lg hover:border-[#145a52] transition-colors cursor-pointer group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-lg font-semibold text-[#2b2118] group-hover:text-[#145a52]">
                      {item.word}
                    </span>
                    <Volume2 className="w-3.5 h-3.5 text-[#665340] group-hover:text-[#145a52]" strokeWidth={1.8} />
                  </div>
                  <p className="text-xs font-mono text-[#a86e18] mt-0.5">{item.phonetic}</p>
                  <p className="text-xs text-[#665340] mt-1">{item.meaningEn}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Directions + QR Code */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-8 space-y-3">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#665340]">
                <span className="inline-flex items-center gap-1.5 font-mono text-[#2b2118] tabular-nums">
                  <MapPin className="w-3.5 h-3.5 text-[#9c3d28]" strokeWidth={1.8} />
                  {attraction.coordinates.lat.toFixed(4)}° N, {attraction.coordinates.lng.toFixed(4)}° E
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#145a52]" strokeWidth={1.8} />
                  {attraction.openHoursEn}
                </span>
              </div>
              <p className="text-sm text-[#2b2118] leading-relaxed">{attraction.directionsEn}</p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={attraction.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#145a52] rounded-md hover:bg-[#0e433d] transition-colors"
                >
                  <Navigation className="w-4 h-4" strokeWidth={1.8} />
                  <span>Directions in Google Maps</span>
                </a>
                <a
                  href={attraction.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#2b2118] border border-[#d9c5a6] rounded-md hover:border-[#145a52] transition-colors"
                >
                  <ExternalLink className="w-4 h-4" strokeWidth={1.8} />
                  <span>View Pin</span>
                </a>
              </div>
            </div>

            <div className="md:col-span-4 flex flex-col items-center bg-[#fffdf8] border border-[#d9c5a6] rounded-lg p-4">
              {qrUrl && (
                <img
                  src={qrUrl}
                  alt={`QR code for ${attraction.nameEn}`}
                  className="w-32 h-32 object-contain"
                />
              )}
              <p className="text-xs font-medium text-[#2b2118] mt-2 text-center">
                Scan for Directions
              </p>
              <p className="text-[11px] text-[#665340] text-center">Google Maps</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
