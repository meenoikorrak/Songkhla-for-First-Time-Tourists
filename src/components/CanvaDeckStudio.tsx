import { useCallback, useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Pause,
  Play,
  Printer,
  Volume2,
  X,
} from 'lucide-react';
import {
  ATTRACTIONS,
  CULTURE_ITEMS,
  FOOD_SPREAD_IMAGE,
  HERO_IMAGE,
  LOCAL_FOODS,
  ProjectSettings,
  getEffectiveEvaluationUrl,
  getEffectiveWebsiteUrl,
  isValidGoogleFormUrl,
} from '../data/songkhlaData';
import { SafeImage } from './SafeImage';
import { downloadQrPosterA4, downloadSlideAsPng } from '../utils/canvasExport';
import { isSpeechSupported, speakEnglish, stopNarration } from '../utils/speech';

export interface DeckSlide {
  id: string;
  kicker: string;
  titleTh: string;
  titleEn: string;
  bodyTh: string;
  bodyEn: string;
  metaLine?: string;
  image?: string;
  qrUrl?: string;
  qrCaption?: string;
  narration: string;
  footerRight: string;
}

interface CanvaDeckStudioProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ProjectSettings;
  initialAutoPlay?: boolean;
}

export function buildProjectSlides(settings: ProjectSettings): DeckSlide[] {
  const websiteUrl = getEffectiveWebsiteUrl(settings.websiteUrl);
  const evalUrl = getEffectiveEvaluationUrl(settings);
  const hasGoogleForm = isValidGoogleFormUrl(settings.googleFormUrl);

  const attractionSlides: DeckSlide[] = ATTRACTIONS.map((place) => ({
    id: `slide-${place.id}`,
    kicker: `Attraction ${place.order} · ${place.categoryLabelEn}`,
    titleTh: '',
    titleEn: place.nameEn,
    bodyTh: '',
    bodyEn: place.fullDescEn,
    metaLine: `${place.coordinates.lat.toFixed(4)}° N, ${place.coordinates.lng.toFixed(4)}° E  ·  ${place.travelMinutesFromOldTown}`,
    image: place.image,
    narration: place.narrationEn,
    footerRight: 'Map QR on Slide 10',
  }));

  return [
    {
      id: 'slide-cover',
      kicker: 'English Skill Development Project · Songkhla Province',
      titleTh: '',
      titleEn: 'Songkhla for First Time Tourists',
      bodyTh: '',
      bodyEn:
        'An English-language travel guide showcasing Songkhla Old Town, peaceful beaches, southern cuisine, local traditions, audio narration, interactive map, and scannable QR codes.',
      metaLine: `${settings.schoolNameEn}  ·  ${settings.academicYear}`,
      image: HERO_IMAGE,
      narration:
        'Welcome to Songkhla for First Time Tourists. This presentation introduces Songkhla’s top five landmarks, local food, southern traditions, travel map, and evaluation survey.',
      footerRight: 'Cover',
    },
    {
      id: 'slide-overview',
      kicker: 'Project Overview',
      titleTh: '',
      titleEn: 'Discover Thailand’s Two-Sea Heritage City',
      bodyTh: '',
      bodyEn:
        'Set between Songkhla Lake and the Gulf of Thailand, Songkhla blends Thai, Chinese, and Malay heritage. Steps 4.1–4.3 cover website promotion, QR code access & evaluation, and statistical analysis.',
      metaLine: '5 Landmarks  ·  6 Local Dishes  ·  4 Cultural Traditions  ·  English Audio',
      qrUrl: websiteUrl,
      qrCaption: 'Scan to Visit Website',
      narration:
        'Songkhla sits between Songkhla Lake and the Gulf of Thailand. Visitors scan QR codes to read English guides, listen to audio narration, open Google Maps, and submit feedback.',
      footerRight: 'Overview',
    },
    ...attractionSlides,
    {
      id: 'slide-food',
      kicker: 'Local Gastronomy',
      titleTh: '',
      titleEn: 'Authentic Flavors of Songkhla Cuisine',
      bodyTh: '',
      bodyEn: LOCAL_FOODS.map((f) => `${f.nameEn} (${f.subtitleEn})`).join('  ·  '),
      metaLine: 'Recommended area: Nang Ngam Road & Old Town morning markets',
      image: FOOD_SPREAD_IMAGE,
      narration:
        'Songkhla is famous for southern Thai dishes including Khao Yam blue herb rice salad, Khao Stu spiced stew, crisp Tao Kua noodle salad, creamy Khai Krop egg yolks, bamboo-steamed Khanom Boak, and traditional ice cream with charcoal egg cakes.',
      footerRight: 'Local Food',
    },
    {
      id: 'slide-culture',
      kicker: 'Culture & Traditions',
      titleTh: '',
      titleEn: 'Traditions Shaped by Thai, Chinese & Malay Roots',
      bodyTh: '',
      bodyEn: CULTURE_ITEMS.map((c) => `${c.order}. ${c.titleEn} (${c.seasonEn})`).join('  ·  '),
      metaLine: 'UNESCO-Listed Nora Dance · Nang Talung · Lak Phra Festival',
      image: CULTURE_ITEMS[0].image,
      narration:
        'Songkhla’s culture blends Thai, Chinese, and Malay traditions, including the October Lak Phra festival, fishing communities on Songkhla Lake, UNESCO-listed Nora dance, and Nang Talung shadow puppetry.',
      footerRight: 'Culture',
    },
    {
      id: 'slide-qr',
      kicker: 'Evaluation QR Hub',
      titleTh: '',
      titleEn: hasGoogleForm ? 'Scan for Google Form Survey' : 'Scan to Evaluate This Guide',
      bodyTh: '',
      bodyEn:
        'Thank you for exploring Songkhla for First Time Tourists! Please scan the QR code to submit your ratings and comments for our statistical analysis.',
      metaLine: settings.creators,
      qrUrl: evalUrl,
      qrCaption: hasGoogleForm ? 'Scan to Open Google Form' : 'Scan to Open Online Survey',
      narration:
        'Thank you for visiting Songkhla for First Time Tourists. Please scan the QR code on screen to share your feedback and help us evaluate this project.',
      footerRight: 'Survey QR',
    },
    {
      id: 'slide-contact',
      kicker: 'Project Credits',
      titleTh: '',
      titleEn: 'Thank You & Contact Us',
      bodyTh: '',
      bodyEn: `School: ${settings.schoolNameEn}. Contact: ${settings.contactEmail} · Tel: ${settings.contactPhone}.`,
      metaLine: `${settings.academicYear}  ·  ${settings.contactEmail}`,
      qrUrl: websiteUrl,
      qrCaption: 'Share Website QR',
      narration:
        'Thank you for watching our presentation on Songkhla for First Time Tourists. We hope this guide inspires your first journey to Songkhla Province.',
      footerRight: 'Credits',
    },
  ];
}

export function CanvaDeckStudio({
  isOpen,
  onClose,
  settings,
  initialAutoPlay = false,
}: CanvaDeckStudioProps) {
  const slides = useMemo(() => buildProjectSlides(settings), [settings]);
  const [index, setIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(initialAutoPlay);
  const [exporting, setExporting] = useState<'slide' | 'poster' | null>(null);
  const [qrMap, setQrMap] = useState<Record<string, string>>({});

  const current = slides[index] || slides[0];

  useEffect(() => {
    let active = true;
    const urls = Array.from(new Set(slides.map((s) => s.qrUrl).filter(Boolean) as string[]));
    Promise.all(
      urls.map(async (url) => {
        const data = await QRCode.toDataURL(url, {
          width: 360,
          margin: 2,
          color: { dark: '#145a52', light: '#FFFFFF' },
        });
        return [url, data] as const;
      })
    ).then((pairs) => {
      if (!active) return;
      const map: Record<string, string> = {};
      pairs.forEach(([u, d]) => {
        map[u] = d;
      });
      setQrMap(map);
    });
    return () => {
      active = false;
    };
  }, [slides]);

  useEffect(() => {
    if (isOpen && initialAutoPlay) setIsAutoPlaying(true);
    if (!isOpen) {
      setIsAutoPlaying(false);
      stopNarration();
    }
  }, [isOpen, initialAutoPlay]);

  const goToNext = useCallback(() => {
    setIndex((prev) => (prev + 1 < slides.length ? prev + 1 : 0));
  }, [slides.length]);

  const goToPrev = useCallback(() => {
    setIndex((prev) => (prev - 1 >= 0 ? prev - 1 : slides.length - 1));
  }, [slides.length]);

  useEffect(() => {
    if (!isOpen || !isAutoPlaying) return;
    let timer: ReturnType<typeof setTimeout> | null = null;

    if (isSpeechSupported()) {
      speakEnglish(current.narration, `deck-${current.id}`, {
        rate: 0.96,
        onEnd: () => {
          timer = setTimeout(() => {
            if (index + 1 < slides.length) setIndex((prev) => prev + 1);
            else setIsAutoPlaying(false);
          }, 900);
        },
      });
    } else {
      timer = setTimeout(() => {
        if (index + 1 < slides.length) setIndex((prev) => prev + 1);
        else setIsAutoPlaying(false);
      }, 6000);
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [isOpen, isAutoPlaying, current, index, slides.length]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopNarration();
        setIsAutoPlaying(false);
        onClose();
      } else if (e.key === 'ArrowRight') {
        setIsAutoPlaying(false);
        stopNarration();
        goToNext();
      } else if (e.key === 'ArrowLeft') {
        setIsAutoPlaying(false);
        stopNarration();
        goToPrev();
      }
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose, goToNext, goToPrev]);

  const handleDownloadSlide = async () => {
    setExporting('slide');
    try {
      await downloadSlideAsPng(
        {
          slideNumber: String(index + 1).padStart(2, '0'),
          totalSlides: String(slides.length).padStart(2, '0'),
          kicker: current.kicker,
          titleTh: current.titleTh,
          titleEn: current.titleEn,
          bodyTh: current.bodyTh,
          bodyEn: current.bodyEn,
          footerRight: current.footerRight,
          imageSrc: current.image,
          metaLine: current.metaLine,
          qrUrl: current.qrUrl,
          qrCaption: current.qrCaption,
        },
        `songkhla-slide-${String(index + 1).padStart(2, '0')}.png`
      );
    } finally {
      setExporting(null);
    }
  };

  const handleDownloadPoster = async () => {
    setExporting('poster');
    try {
      await downloadQrPosterA4(settings);
    } finally {
      setExporting(null);
    }
  };

  const handlePrintPdf = () => {
    stopNarration();
    setIsAutoPlaying(false);
    window.print();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#231a12] text-white flex flex-col no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Presentation Deck"
    >
      {/* Top Studio Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-white/10 bg-[#2d2218]">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-display text-base sm:text-lg font-semibold whitespace-nowrap">
            Presentation Slides
          </span>
          <span className="hidden sm:inline text-xs text-white/60 whitespace-nowrap tabular-nums">
            Slide {String(index + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => {
              if (isAutoPlaying) {
                setIsAutoPlaying(false);
                stopNarration();
              } else {
                setIsAutoPlaying(true);
              }
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              isAutoPlaying ? 'bg-[#9c3d28] text-white' : 'bg-[#145a52] text-white hover:bg-[#196f65]'
            }`}
          >
            {isAutoPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" strokeWidth={1.8} />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" strokeWidth={1.8} />
                <span>Auto Play</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadSlide}
            disabled={exporting !== null}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white/10 hover:bg-white/20 rounded-md transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" strokeWidth={1.8} />
            <span>{exporting === 'slide' ? 'Saving...' : 'Download PNG'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPoster}
            disabled={exporting !== null}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white/10 hover:bg-white/20 rounded-md transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" strokeWidth={1.8} />
            <span>{exporting === 'poster' ? 'Saving...' : 'Poster A4'}</span>
          </button>

          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white/10 hover:bg-white/20 rounded-md transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" strokeWidth={1.8} />
            <span>Export PDF</span>
          </button>

          <a
            href={settings.teacherDriveUrl || 'https://drive.google.com/drive/my-drive'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#fcf7ee] text-[#2b2118] hover:bg-[#f3e8d6] rounded-md transition-colors whitespace-nowrap"
          >
            <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.8} />
            <span>Google Drive</span>
          </a>

          <button
            type="button"
            onClick={() => {
              setIsAutoPlaying(false);
              stopNarration();
              onClose();
            }}
            className="p-1.5 text-white/75 hover:text-white rounded-md cursor-pointer"
            aria-label="Close slides"
          >
            <X className="w-5 h-5" strokeWidth={1.8} />
          </button>
        </div>
      </div>

      {/* Main 16:9 Stage */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8 overflow-auto">
        <div className="w-full max-w-6xl aspect-video bg-[#fcf7ee] text-[#2b2118] rounded-xl overflow-hidden shadow-2xl border border-[#d9c5a6]/30 relative flex flex-col justify-between">
          <div className="tile-divider shrink-0 bg-[#f3e8d6]" />

          <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-10 px-6 sm:px-12 py-6 sm:py-8 items-center min-h-0">
            <div className="md:col-span-7 flex flex-col justify-center min-w-0">
              <p className="text-[11px] sm:text-xs font-semibold text-[#9c3d28] mb-2">
                {current.kicker}
              </p>
              <div className="h-px bg-[#d9c5a6] mb-4" />
              <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#2b2118] leading-tight">
                {current.titleEn}
              </h2>
              <p className="text-sm sm:text-base text-[#665340] leading-relaxed mt-5 line-clamp-5">
                {current.bodyEn}
              </p>
              {current.metaLine && (
                <p className="text-[11px] sm:text-xs font-mono text-[#a86e18] mt-5 pt-3 border-t border-[#eadbc3] truncate">
                  {current.metaLine}
                </p>
              )}
            </div>

            <div className="md:col-span-5 h-full flex items-center justify-center min-h-[160px]">
              {current.image ? (
                <div className="w-full h-full max-h-[400px] aspect-square md:aspect-auto rounded-lg overflow-hidden border border-[#d9c5a6] bg-[#ede0c9]">
                  <SafeImage
                    src={current.image}
                    alt={current.titleEn}
                    className="w-full h-full object-cover"
                    fallbackTitle={current.titleEn}
                  />
                </div>
              ) : current.qrUrl ? (
                <div className="bg-white border border-[#d9c5a6] rounded-xl p-5 flex flex-col items-center shadow-sm">
                  {qrMap[current.qrUrl] ? (
                    <img
                      src={qrMap[current.qrUrl]}
                      alt={`QR code for ${current.titleEn}`}
                      className="w-40 h-40 sm:w-52 sm:h-52 object-contain"
                    />
                  ) : (
                    <div className="w-40 h-40 bg-[#f3e8d6] rounded" />
                  )}
                  <p className="text-xs font-medium text-[#2b2118] mt-3">
                    {current.qrCaption || 'Scan QR Code'}
                  </p>
                </div>
              ) : null}
            </div>
          </div>

          <div className="px-6 sm:px-12 py-3 border-t border-[#d9c5a6] flex items-center justify-between text-[11px] sm:text-xs text-[#665340] bg-[#f3e8d6]/70 shrink-0">
            <span className="truncate">Songkhla for First Time Tourists</span>
            <span className="font-mono tabular-nums whitespace-nowrap shrink-0 ml-4">
              {current.footerRight} · {String(index + 1).padStart(2, '0')} /{' '}
              {String(slides.length).padStart(2, '0')}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="border-t border-white/10 bg-[#2d2218] px-4 sm:px-6 py-3 space-y-3">
        <div className="flex items-center justify-between gap-4 max-w-6xl mx-auto">
          <button
            type="button"
            onClick={() => {
              setIsAutoPlaying(false);
              stopNarration();
              goToPrev();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white/10 hover:bg-white/20 rounded-md cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={1.8} />
            <span>Previous</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsAutoPlaying(false);
              speakEnglish(current.narration, `manual-slide-${current.id}`, { rate: 0.94 });
            }}
            className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-white/90 hover:text-white bg-white/10 hover:bg-white/20 rounded-md cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" strokeWidth={1.8} />
            <span>Listen to Audio Narration</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsAutoPlaying(false);
              stopNarration();
              goToNext();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white/10 hover:bg-white/20 rounded-md cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" strokeWidth={1.8} />
          </button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar max-w-6xl mx-auto pb-0.5">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setIsAutoPlaying(false);
                stopNarration();
                setIndex(i);
              }}
              className={`px-3 py-1.5 text-[11px] font-medium rounded shrink-0 whitespace-nowrap transition-colors cursor-pointer ${
                i === index
                  ? 'bg-[#145a52] text-white'
                  : 'bg-white/10 text-white/75 hover:bg-white/20 hover:text-white'
              }`}
            >
              {String(i + 1).padStart(2, '0')}.{' '}
              {s.titleEn.length > 18 ? `${s.titleEn.slice(0, 17)}…` : s.titleEn}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PrintableDeckView({ settings }: { settings: ProjectSettings }) {
  const slides = useMemo(() => buildProjectSlides(settings), [settings]);
  const [qrMap, setQrMap] = useState<Record<string, string>>({});

  useEffect(() => {
    const urls = Array.from(new Set(slides.map((s) => s.qrUrl).filter(Boolean) as string[]));
    Promise.all(
      urls.map(async (url) => {
        const data = await QRCode.toDataURL(url, {
          width: 320,
          margin: 2,
          color: { dark: '#145a52', light: '#FFFFFF' },
        });
        return [url, data] as const;
      })
    ).then((pairs) => {
      const m: Record<string, string> = {};
      pairs.forEach(([u, d]) => {
        m[u] = d;
      });
      setQrMap(m);
    });
  }, [slides]);

  return (
    <div className="hidden print-only-deck">
      {slides.map((slide, i) => (
        <div
          key={slide.id}
          className="print-slide-page flex-col justify-between bg-[#fcf7ee] text-[#2b2118]"
        >
          <div className="tile-divider shrink-0 bg-[#f3e8d6]" />
          <div className="flex-1 grid grid-cols-12 gap-10 px-14 py-10 items-center">
            <div className="col-span-7">
              <p className="text-xs font-semibold text-[#9c3d28] mb-3">{slide.kicker}</p>
              <div className="h-px bg-[#d9c5a6] mb-6" />
              <h2 className="font-display text-4xl font-semibold text-[#2b2118] leading-snug">
                {slide.titleEn}
              </h2>
              <p className="text-base text-[#665340] leading-relaxed mt-6">{slide.bodyEn}</p>
              {slide.metaLine && (
                <p className="text-xs font-mono text-[#a86e18] mt-6 pt-4 border-t border-[#d9c5a6]">
                  {slide.metaLine}
                </p>
              )}
            </div>
            <div className="col-span-5 flex items-center justify-center">
              {slide.image ? (
                <img
                  src={slide.image}
                  alt={slide.titleEn}
                  className="w-full aspect-square object-cover rounded-xl border border-[#d9c5a6]"
                />
              ) : slide.qrUrl && qrMap[slide.qrUrl] ? (
                <div className="bg-white border border-[#d9c5a6] rounded-xl p-6 flex flex-col items-center">
                  <img src={qrMap[slide.qrUrl]} alt={slide.titleEn} className="w-60 h-60" />
                  <p className="text-sm text-[#665340] mt-3">{slide.qrCaption}</p>
                </div>
              ) : null}
            </div>
          </div>
          <div className="px-14 py-4 border-t border-[#d9c5a6] flex items-center justify-between text-xs text-[#665340] bg-[#f3e8d6]">
            <span>Songkhla for First Time Tourists</span>
            <span className="font-mono">
              {slide.footerRight} · {String(i + 1).padStart(2, '0')} /{' '}
              {String(slides.length).padStart(2, '0')}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
