import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Download,
  ExternalLink,
  FolderOpen,
  ImagePlus,
  MapPin,
  Menu,
  Play,
  Presentation,
  Settings2,
  X,
} from 'lucide-react';
import {
  ATTRACTIONS,
  Attraction,
  CULTURE_ITEMS,
  DEFAULT_PROJECT_SETTINGS,
  FOOD_SPREAD_IMAGE,
  HERO_IMAGE,
  LOCAL_FOODS,
  PROJECT_METHODOLOGY,
  ProjectSettings,
  getEffectiveEvaluationUrl,
  getEffectiveWebsiteUrl,
  isValidGoogleFormUrl,
} from './data/songkhlaData';
import { SafeImage } from './components/SafeImage';
import { AudioNarratorButton } from './components/AudioNarratorButton';
import { TravelMapSection } from './components/TravelMapSection';
import { QrCodeCard } from './components/QrCodeCard';
import { AttractionDetailModal } from './components/AttractionDetailModal';
import { CanvaDeckStudio, PrintableDeckView } from './components/CanvaDeckStudio';
import { EvaluationSurveySection } from './components/EvaluationSurveySection';
import { PhotoManagerModal } from './components/PhotoManagerModal';
import { downloadQrPosterA4 } from './utils/canvasExport';

const STORAGE_KEY = 'songkhla_project_settings_v3';

// Toggle to `true` when ready to show Project Methodology, Contact Us, and Presentation Materials publicly.
const SHOW_PROJECT_SECTIONS = false;

type CategoryFilter = 'all' | 'heritage' | 'beach' | 'viewpoint' | 'landmark';

export default function App() {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [selectedAttraction, setSelectedAttraction] = useState<Attraction | null>(null);
  const [deckOpen, setDeckOpen] = useState(false);
  const [deckAutoPlay, setDeckAutoPlay] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [posterExporting, setPosterExporting] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [photoManagerOpen, setPhotoManagerOpen] = useState(false);

  const [settings] = useState<ProjectSettings>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          ...DEFAULT_PROJECT_SETTINGS,
          ...parsed,
          websiteUrl: getEffectiveWebsiteUrl(parsed.websiteUrl),
          googleFormUrl:
            parsed.googleFormUrl && !String(parsed.googleFormUrl).includes('YOUR_GOOGLE_FORM_ID')
              ? parsed.googleFormUrl
              : '',
        };
      }
    } catch {
      // Ignore storage access errors
    }
    return DEFAULT_PROJECT_SETTINGS;
  });
  useEffect(() => {
    if (!settingsModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSettingsModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [settingsModalOpen]);

  const effectiveWebsiteUrl = getEffectiveWebsiteUrl(settings.websiteUrl);
  const effectiveEvalUrl = getEffectiveEvaluationUrl(settings);
  const hasRealGoogleForm = isValidGoogleFormUrl(settings.googleFormUrl);

  const handleExportQrPoster = async () => {
    setPosterExporting(true);
    try {
      await downloadQrPosterA4(settings);
    } finally {
      setPosterExporting(false);
    }
  };

  const openPresentation = (autoPlay = false) => {
    setDeckAutoPlay(autoPlay);
    setDeckOpen(true);
  };

  const filteredAttractions =
    categoryFilter === 'all'
      ? ATTRACTIONS
      : ATTRACTIONS.filter((a) => a.category === categoryFilter);

  return (
    <div className="min-h-screen southern-paper text-[#2b2118]">
      {/* Main Interactive Site */}
      <div className="no-print">
        {/* Strict 3-Zone Top Bar Contract */}
        <header className="sticky top-0 z-40 bg-[#fcf7ee]/95 backdrop-blur-sm border-b border-[#d9c5a6]">
          <div className="max-w-7xl mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
            <a
              href="#home"
              className="font-display text-lg font-semibold tracking-tight text-[#145a52] whitespace-nowrap shrink-0"
            >
              Songkhla
            </a>

            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#665340]">
              <a
                href="#attractions"
                className="hover:text-[#9c3d28] transition-colors whitespace-nowrap shrink-0"
              >
                Attractions
              </a>
              <a
                href="#food"
                className="hover:text-[#9c3d28] transition-colors whitespace-nowrap shrink-0"
              >
                Local Food
              </a>
              <a
                href="#culture"
                className="hover:text-[#9c3d28] transition-colors whitespace-nowrap shrink-0"
              >
                Culture
              </a>
              <a
                href="#map"
                className="hover:text-[#9c3d28] transition-colors whitespace-nowrap shrink-0"
              >
                Travel Map
              </a>
              <a
                href="#qr-codes"
                className="hover:text-[#9c3d28] transition-colors whitespace-nowrap shrink-0"
              >
                QR &amp; Survey
              </a>
            </nav>

            <div className="flex items-center gap-3 shrink-0">
              {SHOW_PROJECT_SECTIONS ? (
                <button
                  type="button"
                  onClick={() => openPresentation(false)}
                  className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#145a52] rounded-md hover:bg-[#0e433d] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Presentation className="w-3.5 h-3.5" strokeWidth={1.8} />
                  <span>Presentation Slides</span>
                </button>
              ) : (
                <a
                  href="#map"
                  className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#145a52] rounded-md hover:bg-[#0e433d] transition-colors whitespace-nowrap shrink-0"
                >
                  <MapPin className="w-3.5 h-3.5" strokeWidth={1.8} />
                  <span>View Map</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="md:hidden p-2 text-[#2b2118] rounded-md hover:bg-[#f3e8d6] cursor-pointer"
                aria-label="Open menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="md:hidden border-t border-[#d9c5a6] bg-[#fcf7ee] px-6 py-4 space-y-2.5">
              {[
                { label: 'Attractions', href: '#attractions' },
                { label: 'Local Food', href: '#food' },
                { label: 'Culture & Traditions', href: '#culture' },
                { label: 'Travel Map', href: '#map' },
                { label: 'QR Hub & Survey', href: '#qr-codes' },
                ...(SHOW_PROJECT_SECTIONS
                  ? [{ label: 'Contact Us', href: '#contact' }]
                  : []),
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-medium text-[#2b2118] border-b border-[#eadbc3] last:border-b-0"
                >
                  {link.label}
                </a>
              ))}
              {SHOW_PROJECT_SECTIONS && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openPresentation(false);
                  }}
                  className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#145a52] rounded-md"
                >
                  <Presentation className="w-4 h-4" strokeWidth={1.8} />
                  <span>Presentation Slides</span>
                </button>
              )}
            </div>
          )}
        </header>

        <div className="tile-divider bg-[#f3e8d6]/70" aria-hidden="true" />

        {/* 1. HOME / HERO */}
        <section id="home" className="relative pt-10 pb-14 lg:pt-14 lg:pb-20">
          <div className="max-w-7xl mx-auto px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs sm:text-sm font-semibold text-[#9c3d28] mb-3">
                  Southern Thailand Coastal Heritage
                </p>

                <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-semibold leading-[1.14] tracking-tight text-[#2b2118]">
                  Songkhla for
                  <span className="block text-[#145a52] mt-1">
                    First Time Tourists
                  </span>
                </h1>

                <p className="text-base text-[#665340] leading-relaxed mt-6 max-w-xl">
                  Discover Songkhla’s colorful Old Town shophouses, Samila Beach’s Golden Mermaid, panoramic hilltop temples, living coastal traditions, and authentic southern Thai cuisine with interactive maps and English audio guides.
                </p>

                <div className="flex flex-wrap items-center gap-3 mt-8">
                  <a
                    href="#attractions"
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#145a52] rounded-md hover:bg-[#0e433d] transition-colors whitespace-nowrap"
                  >
                    <span>Explore Songkhla</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.8} />
                  </a>
                  <a
                    href="#map"
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#9c3d28] bg-[#fffdf8] border border-[#d9c5a6] rounded-md hover:border-[#9c3d28] transition-colors whitespace-nowrap"
                  >
                    <MapPin className="w-4 h-4" strokeWidth={1.8} />
                    <span>Travel Map</span>
                  </a>
                  {SHOW_PROJECT_SECTIONS && (
                    <button
                      type="button"
                      onClick={() => openPresentation(true)}
                      className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#9c3d28] bg-[#fffdf8] border border-[#d9c5a6] rounded-md hover:border-[#9c3d28] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Play className="w-4 h-4" strokeWidth={1.8} />
                      <span>Auto-Play Slides</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="lg:col-span-6 relative rounded-xl overflow-hidden border-2 border-[#d9c5a6] min-h-[340px] lg:min-h-[460px] bg-[#cfe0db]">
                <SafeImage
                  src={HERO_IMAGE}
                  alt="Golden Mermaid statue at Samila Beach, Songkhla overlooking Koh Nu and Koh Maeo"
                  className="w-full h-full object-cover"
                  fallbackTitle="Samila Beach, Songkhla"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1f160f]/75 via-[#1f160f]/15 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-white">
                  <div>
                    <p className="text-xs font-medium text-[#f5dfb3]">
                      Laem Samila Headland
                    </p>
                    <p className="font-display text-xl font-medium mt-0.5">
                      Golden Mermaid &amp; Koh Nu–Koh Maeo
                    </p>
                  </div>
                  <AudioNarratorButton
                    id="hero-intro"
                    text="Welcome to Songkhla for First Time Tourists. Located between Songkhla Lake and the Gulf of Thailand, Songkhla charms visitors with historic Old Town streets, Samila Beach, Tang Kuan Hill, local cuisine, and warm southern culture."
                    label="Listen"
                    variant="subtle"
                  />
                </div>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-[#d9c5a6] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#665340]">
              <span><strong className="text-[#145a52] tabular-nums">5</strong> Top Landmarks</span>
              <span aria-hidden="true">·</span>
              <span><strong className="text-[#145a52] tabular-nums">6</strong> Local Dishes</span>
              <span aria-hidden="true">·</span>
              <span><strong className="text-[#145a52] tabular-nums">4</strong> Cultural Traditions</span>
              <span aria-hidden="true">·</span>
              <span>Interactive Map &amp; QR Codes</span>
            </div>
          </div>
        </section>

        <div className="tile-divider bg-[#f3e8d6]/50" aria-hidden="true" />

        {/* 2. TOURIST ATTRACTIONS */}
        <section id="attractions" className="py-20 lg:py-24">
          <div className="max-w-7xl mx-auto px-6 lg:px-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div>
                <p className="text-xs font-semibold text-[#9c3d28] mb-2">
                  01. Tourist Attractions
                </p>
                <h2 className="font-display text-3xl lg:text-4xl font-semibold text-[#2b2118] tracking-tight">
                  5 Must-Visit Landmarks
                </h2>
                <p className="text-sm sm:text-base text-[#665340] mt-2">
                  Select any landmark to explore key vocabulary, listen to the English audio guide, and open Google Maps directions.
                </p>
              </div>

              <div className="inline-flex items-center gap-1 p-1 bg-[#f3e8d6] rounded-lg border border-[#d9c5a6] overflow-x-auto no-scrollbar">
                {(
                  [
                    { id: 'all', label: 'All (5)' },
                    { id: 'heritage', label: 'Old Town' },
                    { id: 'beach', label: 'Beaches' },
                    { id: 'viewpoint', label: 'Viewpoint' },
                    { id: 'landmark', label: 'Monument' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCategoryFilter(tab.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      categoryFilter === tab.id
                        ? 'bg-[#fffdf8] text-[#145a52] shadow-xs'
                        : 'text-[#665340] hover:text-[#2b2118]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredAttractions.map((place, idx) => {
                const isLead = categoryFilter === 'all' && idx === 0;
                return (
                  <article
                    key={place.id}
                    className={`group flex flex-col bg-[#fffdf8] border border-[#d9c5a6] rounded-xl overflow-hidden transition-colors hover:border-[#145a52] ${
                      isLead ? 'md:col-span-2 lg:col-span-2 lg:grid lg:grid-cols-12' : ''
                    }`}
                  >
                    <div
                      onClick={() => setSelectedAttraction(place)}
                      className={`relative cursor-pointer overflow-hidden bg-[#cfe0db] ${
                        isLead ? 'aspect-[4/3] lg:aspect-auto lg:col-span-7 lg:min-h-[340px]' : 'aspect-[4/3]'
                      }`}
                    >
                      <SafeImage
                        src={place.image}
                        alt={place.nameEn}
                        className={`w-full h-full transition-transform duration-500 group-hover:scale-[1.03] ${
                          place.imageFit === 'contain' ? 'object-contain bg-[#2f5b6b]' : 'object-cover'
                        }`}
                        fallbackTitle={place.nameEn}
                      />
                    </div>

                    <div
                      className={`p-6 flex flex-col justify-between flex-1 ${
                        isLead ? 'lg:col-span-5 lg:p-7' : ''
                      }`}
                    >
                      <div>
                        <p className="text-xs text-[#665340] mb-2">
                          <span className="font-mono text-[#9c3d28] font-semibold">{place.order}</span>
                          <span className="mx-2" aria-hidden="true">·</span>
                          <span>{place.categoryLabelEn}</span>
                        </p>

                        <h3
                          onClick={() => setSelectedAttraction(place)}
                          className="font-display text-2xl font-semibold text-[#2b2118] group-hover:text-[#145a52] transition-colors cursor-pointer leading-snug"
                        >
                          {place.nameEn}
                        </h3>

                        <p className="text-sm text-[#665340] leading-relaxed mt-3">
                          {place.shortDescEn}
                        </p>
                      </div>

                      <div className="mt-5 pt-4 border-t border-[#eadbc3] flex flex-wrap items-center justify-between gap-3">
                        <AudioNarratorButton
                          id={`card-${place.id}`}
                          text={place.narrationEn}
                          audioSrc={place.audioSrc}
                          label="Listen"
                          variant="outline"
                        />
                        <div className="flex items-center gap-3">
                          <a
                            href={place.directionsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#665340] hover:text-[#9c3d28] transition-colors whitespace-nowrap"
                          >
                            <MapPin className="w-3.5 h-3.5" strokeWidth={1.8} />
                            <span>Map</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => setSelectedAttraction(place)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#145a52] hover:underline whitespace-nowrap cursor-pointer"
                          >
                            <span>Details</span>
                            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.8} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <div className="tile-divider bg-[#f3e8d6]/70" aria-hidden="true" />

        {/* 3. LOCAL FOOD */}
        <section id="food" className="py-20 lg:py-24 bg-[#f3e8d6]/55">
          <div className="max-w-7xl mx-auto px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch mb-14">
              <div className="lg:col-span-6 flex flex-col justify-center">
                <p className="text-xs font-semibold text-[#9c3d28] mb-2">
                  02. Local Food
                </p>
                <h2 className="font-display text-3xl lg:text-4xl font-semibold text-[#2b2118] tracking-tight">
                  Authentic Flavors of Songkhla
                </h2>
                <p className="text-sm sm:text-base text-[#665340] leading-relaxed mt-4 max-w-xl">
                  Rooted in southern herbs, Gulf seafood, and generations of Thai-Chinese recipes, Songkhla’s iconic local dishes are easy to enjoy along Nang Ngam Road and Old Town morning markets.
                </p>
                <div className="mt-6">
                  <AudioNarratorButton
                    id="food-overview"
                    text="Songkhla is famous for its delicious southern Thai dishes. Must-try foods include Khao Yam blue herb rice salad, Khao Stu rich stew, crispy Tao Kua noodle salad, creamy Khai Krop cured egg yolks, bamboo-steamed Khanom Boak, and traditional coconut ice cream with charcoal egg cakes."
                    label="Listen"
                    variant="solid"
                  />
                </div>
              </div>

              <div className="lg:col-span-6 rounded-xl overflow-hidden border-2 border-[#d9c5a6] min-h-[300px] bg-[#ede0c9]">
                <SafeImage
                  src={FOOD_SPREAD_IMAGE}
                  alt="Southern Thai Khao Yam blue butterfly-pea herb rice salad"
                  className="w-full h-full object-cover"
                  fallbackTitle="Songkhla Local Food"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {LOCAL_FOODS.map((dish, idx) => (
                <article
                  key={dish.id}
                  className="group flex flex-col justify-between bg-[#fffdf8] border border-[#d9c5a6] rounded-xl overflow-hidden transition-colors hover:border-[#9c3d28]"
                >
                  <div
                    className={`aspect-[4/3] w-full overflow-hidden bg-[#ede0c9] ${
                      dish.secondaryImage ? 'grid grid-cols-2 gap-0.5' : ''
                    }`}
                  >
                    <SafeImage
                      src={dish.image}
                      alt={dish.secondaryImage ? `${dish.nameEn} — Coconut Ice Cream` : dish.nameEn}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      fallbackTitle={dish.nameEn}
                    />
                    {dish.secondaryImage && (
                      <SafeImage
                        src={dish.secondaryImage}
                        alt={`${dish.nameEn} — Charcoal Egg Cake`}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        fallbackTitle="Charcoal Egg Cake"
                      />
                    )}
                  </div>

                  <div className="p-6 flex flex-col justify-between flex-1">
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-3">
                        <span className="text-xs font-mono text-[#9c3d28] font-medium">
                          Dish {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="text-xs text-[#a86e18] font-medium">
                          {dish.tasteProfileEn}
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-semibold text-[#2b2118] leading-snug">
                        {dish.nameEn}
                      </h3>

                      <p className="text-sm text-[#665340] leading-relaxed mt-3">{dish.descEn}</p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#eadbc3] flex items-center justify-between gap-3">
                      <p className="text-[11px] text-[#665340] truncate">
                        {dish.whereToTryEn}
                      </p>
                      <AudioNarratorButton
                        id={`food-${dish.id}`}
                        text={dish.narrationEn}
                        audioSrc={dish.audioSrc}
                        label="Listen"
                        variant="subtle"
                      />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <div className="tile-divider bg-[#f3e8d6]/50" aria-hidden="true" />

        {/* 4. CULTURE & TRADITIONS */}
        <section id="culture" className="py-20 lg:py-24">
          <div className="max-w-7xl mx-auto px-6 lg:px-10">
            <div className="max-w-3xl mb-12">
              <p className="text-xs font-semibold text-[#9c3d28] mb-2">
                03. Culture &amp; Traditions
              </p>
              <h2 className="font-display text-3xl lg:text-4xl font-semibold text-[#2b2118] tracking-tight">
                Living Traditions of Southern Thailand
              </h2>
              <p className="text-sm sm:text-base text-[#665340] mt-2">
                Seasonal temple festivals, multicultural Thai–Chinese–Malay heritage, and fishing communities along Songkhla Lake.
              </p>
            </div>

            <div className="divide-y divide-[#d9c5a6] border-t border-b border-[#d9c5a6]">
              {CULTURE_ITEMS.map((item) => (
                <article
                  key={item.id}
                  className="py-8 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center"
                >
                  <div className="lg:col-span-4 rounded-xl overflow-hidden border border-[#d9c5a6] bg-[#cfe0db] aspect-[4/3]">
                    <SafeImage
                      src={item.image}
                      alt={item.titleEn}
                      className="w-full h-full object-cover"
                      fallbackTitle={item.titleEn}
                    />
                  </div>

                  <div className="lg:col-span-8 flex flex-col justify-between gap-4">
                    <div>
                      <p className="text-xs text-[#665340] mb-1.5">
                        <span className="font-mono text-[#9c3d28] font-semibold">{item.order}</span>
                        <span className="mx-2" aria-hidden="true">·</span>
                        <span>{item.themeEn}</span>
                        <span className="mx-2" aria-hidden="true">·</span>
                        <span className="text-[#a86e18]">{item.seasonEn}</span>
                      </p>
                      <h3 className="font-display text-2xl font-semibold text-[#2b2118] leading-snug">
                        {item.titleEn}
                      </h3>
                    </div>

                    <p className="text-sm sm:text-base text-[#665340] leading-relaxed">
                      {item.descEn}
                    </p>

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                      <p className="text-xs text-[#145a52] font-medium">
                        {item.keyElementsEn.join(' · ')}
                      </p>
                      <AudioNarratorButton
                        id={`culture-${item.id}`}
                        text={item.narrationEn}
                        audioSrc={item.audioSrc}
                        label="Listen"
                        variant="outline"
                      />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <div className="tile-divider bg-[#f3e8d6]/70" aria-hidden="true" />

        {/* 5. TRAVEL MAP */}
        <TravelMapSection
          onOpenQr={(place) => setSelectedAttraction(place)}
        />

        <div className="tile-divider bg-[#f3e8d6]/50" aria-hidden="true" />

        {/* 6. QR CODE HUB + EVALUATION SURVEY */}
        <section id="qr-codes" className="py-20 lg:py-24">
          <div className="max-w-7xl mx-auto px-6 lg:px-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold text-[#9c3d28] mb-2">
                  05. QR Hub &amp; Survey
                </p>
                <h2 className="font-display text-3xl lg:text-4xl font-semibold text-[#2b2118] tracking-tight">
                  Scan &amp; Evaluate
                </h2>
                <p className="text-sm sm:text-base text-[#665340] mt-2">
                  Scan to open this website, navigate to any of the 5 landmarks in Google Maps, or share your feedback in our visitor survey.
                </p>
              </div>

              {SHOW_PROJECT_SECTIONS && (
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleExportQrPoster}
                    disabled={posterExporting}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#145a52] rounded-md hover:bg-[#0e433d] transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
                  >
                    <Download className="w-4 h-4" strokeWidth={1.8} />
                    <span>{posterExporting ? 'Creating...' : 'Download QR Poster (A4)'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openPresentation(false)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#2b2118] border border-[#d9c5a6] bg-[#fffdf8] rounded-md hover:border-[#145a52] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Presentation className="w-4 h-4" strokeWidth={1.8} />
                    <span>Presentation Slides</span>
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
              <QrCodeCard
                accentLabel="Step 4.1 · Project Website"
                value={effectiveWebsiteUrl}
                titleTh=""
                titleEn="Songkhla Project Website"
                subtitle="Interactive guide with English audio"
                filename="qr-songkhla-website"
                darkColor="#145a52"
                openLabel="Open Website"
              />
              <QrCodeCard
                accentLabel={
                  hasRealGoogleForm
                    ? 'Step 4.2 · Google Form Survey'
                    : 'Step 4.2 · Satisfaction Survey'
                }
                value={effectiveEvalUrl}
                openHref={hasRealGoogleForm ? effectiveEvalUrl : '#evaluation'}
                titleTh=""
                titleEn="Visitor Satisfaction Survey"
                subtitle={hasRealGoogleForm ? 'Google Form' : 'Online evaluation form'}
                filename="qr-evaluation-survey"
                darkColor="#9c3d28"
                openLabel={hasRealGoogleForm ? 'Open Form' : 'Take Survey'}
              />
            </div>

            <div className="pt-8 border-t border-[#d9c5a6]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
                <h3 className="font-display text-2xl font-semibold text-[#2b2118]">
                  Google Maps QR Codes for All 5 Landmarks
                </h3>
                <p className="text-xs text-[#665340]">
                  Scan with a phone camera to launch turn-by-turn directions
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
                {ATTRACTIONS.map((place) => (
                  <QrCodeCard
                    key={place.id}
                    accentLabel={`Stop ${place.order}`}
                    value={place.directionsUrl}
                    titleTh=""
                    titleEn={place.nameEn}
                    subtitle={`${place.coordinates.lat.toFixed(4)}, ${place.coordinates.lng.toFixed(4)}`}
                    filename={`qr-map-${place.id}`}
                    size={180}
                    openLabel="Directions"
                  />
                ))}
              </div>
            </div>

            <EvaluationSurveySection settings={settings} />
          </div>
        </section>

        {/* 7. CONTACT US, METHODOLOGY & PRESENTATION MATERIALS (Hidden from public visitors while SHOW_PROJECT_SECTIONS is false) */}
        {SHOW_PROJECT_SECTIONS && (
          <>
            <div className="tile-divider bg-[#f3e8d6]/70" aria-hidden="true" />
            <section id="contact" className="py-20 lg:py-24 bg-[#f3e8d6]/65">
              <div className="max-w-7xl mx-auto px-6 lg:px-10">
                <div className="mb-16">
                  <p className="text-xs font-semibold text-[#9c3d28] mb-2">
                    06. Project Methodology
                  </p>
                  <h2 className="font-display text-3xl lg:text-4xl font-semibold text-[#2b2118] tracking-tight mb-8">
                    English Tourism Project Workflow
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {PROJECT_METHODOLOGY.map((m) => (
                      <div key={m.step} className="bg-[#fffdf8] border border-[#d9c5a6] rounded-xl p-6">
                        <p className="font-mono text-sm font-semibold text-[#9c3d28] mb-2">
                          Step {m.step}
                        </p>
                        <h3 className="font-display text-xl font-semibold text-[#2b2118]">
                          {m.titleEn}
                        </h3>
                        <p className="text-sm text-[#665340] leading-relaxed mt-3">{m.descEn}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-7 bg-[#fffdf8] border border-[#d9c5a6] rounded-xl p-6 sm:p-8">
                    <div className="pb-5 border-b border-[#eadbc3]">
                      <p className="text-xs font-semibold text-[#9c3d28] mb-1">
                        07. Contact Us
                      </p>
                      <h3 className="font-display text-2xl font-semibold text-[#2b2118]">
                        Project Information &amp; Contact
                      </h3>
                    </div>

                    <dl className="divide-y divide-[#eadbc3] mt-4 text-sm">
                      <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1">
                        <dt className="text-[#665340]">Creators</dt>
                        <dd className="sm:col-span-2 font-medium text-[#2b2118]">
                          {settings.creators}
                        </dd>
                      </div>
                      <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1">
                        <dt className="text-[#665340]">School</dt>
                        <dd className="sm:col-span-2 text-[#2b2118]">
                          <p className="font-medium">{settings.schoolNameEn}</p>
                        </dd>
                      </div>
                      <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1">
                        <dt className="text-[#665340]">Advisor</dt>
                        <dd className="sm:col-span-2 text-[#2b2118]">{settings.advisor}</dd>
                      </div>
                      <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1">
                        <dt className="text-[#665340]">Department</dt>
                        <dd className="sm:col-span-2 text-[#2b2118]">
                          {settings.department} · Academic Year {settings.academicYear}
                        </dd>
                      </div>
                      <div className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1">
                        <dt className="text-[#665340]">Contact</dt>
                        <dd className="sm:col-span-2 text-[#2b2118] space-y-0.5">
                          <p>{settings.contactEmail}</p>
                          <p className="text-[#665340] font-mono text-xs tabular-nums">
                            {settings.contactPhone}
                          </p>
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="lg:col-span-5 bg-[#145a52] text-white rounded-xl p-6 sm:p-8 flex flex-col justify-between space-y-6 border border-[#0e433d]">
                    <div>
                      <p className="text-xs font-medium text-[#f5dfb3] mb-2">
                        Presentation Materials
                      </p>
                      <h3 className="font-display text-2xl sm:text-3xl font-semibold leading-snug">
                        11-Slide Deck &amp; Printable QR Poster
                      </h3>
                      <p className="text-sm text-white/85 leading-relaxed mt-3">
                        Launch the interactive presentation with English audio narration, or download the A4 QR Code poster and printable slides for display.
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      <button
                        type="button"
                        onClick={() => openPresentation(false)}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium bg-[#fcf7ee] text-[#145a52] rounded-md hover:bg-[#f3e8d6] transition-colors cursor-pointer"
                      >
                        <Presentation className="w-4 h-4" strokeWidth={1.8} />
                        <span>Open 11-Slide Deck</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleExportQrPoster}
                        disabled={posterExporting}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium bg-white/15 text-white border border-white/25 rounded-md hover:bg-white/25 transition-colors cursor-pointer disabled:opacity-60"
                      >
                        <Download className="w-4 h-4" strokeWidth={1.8} />
                        <span>
                          {posterExporting ? 'Creating Poster...' : 'Download QR Poster (A4)'}
                        </span>
                      </button>

                      <a
                        href={settings.teacherDriveUrl || 'https://drive.google.com/drive/my-drive'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium bg-[#9c3d28] text-white rounded-md hover:bg-[#823220] transition-colors"
                      >
                        <FolderOpen className="w-4 h-4" strokeWidth={1.8} />
                        <span>Google Drive</span>
                        <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.8} />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        <div className="tile-divider bg-[#f3e8d6]/70" aria-hidden="true" />

        {/* Clean Public Footer */}
        <footer className="bg-[#fcf7ee] py-10">
          <div className="max-w-7xl mx-auto px-6 lg:px-10 flex items-center justify-between gap-4 text-xs text-[#665340]">
            <p>
              <strong className="text-[#2b2118] font-medium">
                Songkhla for First Time Tourists
              </strong>
            </p>
            <button
              type="button"
              onClick={() => setSettingsModalOpen(true)}
              className="inline-flex items-center justify-center p-2 rounded-md text-[#665340]/55 hover:text-[#145a52] hover:bg-[#f3e8d6] transition-colors cursor-pointer"
              aria-label="Settings"
              title="Settings"
            >
              <Settings2 className="w-4 h-4" strokeWidth={1.7} />
            </button>
          </div>
        </footer>
      </div>

      {/* Discreet Quick Tools Modal */}
      {settingsModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b2118]/60 backdrop-blur-xs p-4 no-print"
          onClick={() => setSettingsModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-modal-title"
        >
          <div
            className="w-full max-w-sm bg-[#fcf7ee] border border-[#d9c5a6] rounded-xl shadow-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#d9c5a6]">
              <h2 id="settings-modal-title" className="font-display text-lg font-semibold text-[#2b2118]">
                Settings
              </h2>
              <button
                type="button"
                onClick={() => setSettingsModalOpen(false)}
                className="p-1.5 text-[#665340] hover:text-[#2b2118] rounded-md cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" strokeWidth={1.8} />
              </button>
            </div>

            <div className="mt-5 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  setSettingsModalOpen(false);
                  openPresentation(false);
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium bg-[#145a52] text-white rounded-md hover:bg-[#0e433d] transition-colors cursor-pointer"
              >
                <Presentation className="w-4 h-4" strokeWidth={1.8} />
                <span>Presentation Slides</span>
              </button>
              <button
                type="button"
                onClick={handleExportQrPoster}
                disabled={posterExporting}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium bg-[#f3e8d6] text-[#2b2118] border border-[#d9c5a6] rounded-md hover:bg-[#e2efec] hover:text-[#145a52] transition-colors cursor-pointer disabled:opacity-60"
              >
                <Download className="w-4 h-4" strokeWidth={1.8} />
                <span>{posterExporting ? 'Creating...' : 'Poster A4'}</span>
              </button>
              <a
                href={settings.teacherDriveUrl || 'https://drive.google.com/drive/my-drive'}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium bg-[#f3e8d6] text-[#2b2118] border border-[#d9c5a6] rounded-md hover:bg-[#e2efec] hover:text-[#145a52] transition-colors"
              >
                <FolderOpen className="w-4 h-4" strokeWidth={1.8} />
                <span>Google Drive</span>
              </a>
              <button
                type="button"
                onClick={() => {
                  setSettingsModalOpen(false);
                  setPhotoManagerOpen(true);
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 mt-1 text-xs font-medium text-[#665340] border-t border-[#d9c5a6] pt-4 hover:text-[#145a52] transition-colors cursor-pointer"
              >
                <ImagePlus className="w-4 h-4" strokeWidth={1.8} />
                <span>Change Photos (Preview)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Modals */}
      <PhotoManagerModal
        isOpen={photoManagerOpen}
        onClose={() => setPhotoManagerOpen(false)}
      />

      <AttractionDetailModal
        attraction={selectedAttraction}
        onClose={() => setSelectedAttraction(null)}
      />

      <CanvaDeckStudio
        isOpen={deckOpen}
        onClose={() => setDeckOpen(false)}
        settings={settings}
        initialAutoPlay={deckAutoPlay}
      />

      <PrintableDeckView settings={settings} />
    </div>
  );
}
