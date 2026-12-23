import { useState } from 'react';
import { Clock, ExternalLink, MapPin, Navigation, QrCode } from 'lucide-react';
import { ATTRACTIONS, Attraction } from '../data/songkhlaData';
import { AudioNarratorButton } from './AudioNarratorButton';

interface TravelMapSectionProps {
  onOpenQr: (place: Attraction) => void;
}

export function TravelMapSection({ onOpenQr }: Omit<TravelMapSectionProps, 'lang'>) {
  const [selectedId, setSelectedId] = useState<string>(ATTRACTIONS[0].id);
  const selected = ATTRACTIONS.find((a) => a.id === selectedId) || ATTRACTIONS[0];

  return (
    <section id="map" className="py-20 lg:py-24 bg-[#f3e8d6]/60">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs font-semibold text-[#9c3d28] mb-2">
              04. Travel Map
            </p>
            <h2 className="font-display text-3xl lg:text-4xl font-semibold text-[#2b2118] tracking-tight">
              Songkhla Peninsula Map
            </h2>
            <p className="text-sm sm:text-base text-[#665340] mt-2">
              Click any pin on the map for GPS coordinates, directions, and Google Maps navigation.
            </p>
          </div>
          <p className="text-xs text-[#665340] font-mono tabular-nums">
            Loop ~9.5 km · ~35 min
          </p>
        </div>

        {/* Main Map + Details Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Illustrated Interactive Songkhla Peninsula Map */}
          <div className="lg:col-span-7 bg-[#cfe0db] border border-[#b9ccc5] rounded-xl overflow-hidden relative min-h-[420px] flex flex-col">
            <svg
              viewBox="0 0 100 84"
              className="w-full h-full flex-1"
              role="img"
              aria-label="Illustrated map of Songkhla peninsula showing Old Town, Tang Kuan Hill, Naga Fountain, Samila Beach, and Chalatat Beach"
            >
              <defs>
                <linearGradient id="seaGradSouth" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#cde0da" />
                  <stop offset="100%" stopColor="#b5d0c9" />
                </linearGradient>
                <linearGradient id="landGradSouth" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f9f0df" />
                  <stop offset="100%" stopColor="#efe0c6" />
                </linearGradient>
              </defs>

              {/* Water Base */}
              <rect x="0" y="0" width="100" height="84" fill="url(#seaGradSouth)" />

              {/* Subtle ocean wave lines */}
              <path d="M55,6 Q72,18 90,14" fill="none" stroke="#8fb3a9" strokeWidth="0.35" strokeDasharray="1.5,1.5" />
              <path d="M62,22 Q80,30 96,42" fill="none" stroke="#8fb3a9" strokeWidth="0.35" strokeDasharray="1.5,1.5" />
              <path d="M2,36 Q18,38 22,58" fill="none" stroke="#8fb3a9" strokeWidth="0.35" strokeDasharray="1.5,1.5" />

              {/* Left Peninsula (Singhanakhon side) */}
              <path
                d="M0,10 Q14,16 20,28 Q26,38 18,48 Q12,56 8,70 L0,84 Z"
                fill="#ede0c9"
                stroke="#ccb899"
                strokeWidth="0.5"
              />

              {/* Main Songkhla City Peninsula */}
              <path
                d="M32,84 L32,68 Q31,56 34,44 Q35,34 38,24 Q41,17 47,20 Q53,24 58,31 Q64,37 69,44 Q74,56 80,68 L84,84 Z"
                fill="url(#landGradSouth)"
                stroke="#c7b290"
                strokeWidth="0.6"
              />

              {/* Tang Kuan Hill elevation contour */}
              <ellipse cx="48" cy="44" rx="7" ry="5.5" fill="#d9dec4" stroke="#b5bc98" strokeWidth="0.4" />
              <ellipse cx="48" cy="44" rx="4" ry="3" fill="#c7cfa9" />

              {/* Golden sandy shoreline along Samila & Chalatat */}
              <path
                d="M58,31 Q64,37 69,44 Q74,56 80,68 L83,84"
                fill="none"
                stroke="#e8c784"
                strokeWidth="2.3"
                strokeLinecap="round"
              />

              {/* Koh Nu & Koh Maeo Islands */}
              <g>
                <ellipse cx="78" cy="24" rx="3.4" ry="2.2" fill="#d4dbc0" stroke="#aeb895" strokeWidth="0.4" />
                <text x="78" y="20" textAnchor="middle" fontSize="2.2" fill="#2d4c46" fontFamily="Plus Jakarta Sans, sans-serif">
                  Koh Nu
                </text>
                <ellipse cx="86" cy="27" rx="2.6" ry="1.8" fill="#d4dbc0" stroke="#aeb895" strokeWidth="0.4" />
                <text x="86" y="32" textAnchor="middle" fontSize="2.2" fill="#2d4c46" fontFamily="Plus Jakarta Sans, sans-serif">
                  Koh Maeo
                </text>
              </g>

              {/* Water body labels */}
              <text x="19" y="54" textAnchor="middle" fontSize="2.25" fill="#2b4f48" fontWeight="600" fontStyle="italic" fontFamily="Playfair Display, serif">
                Songkhla Lake
              </text>
              <text x="82" y="45" textAnchor="middle" fontSize="2.25" fill="#2b4f48" fontWeight="600" fontStyle="italic" fontFamily="Playfair Display, serif">
                Gulf of Thailand
              </text>

              {/* Connecting Sightseeing Route Loop */}
              <path
                d="M40,63 L48,44 L42,24 L65,40 L76,66"
                fill="none"
                stroke="#9c3d28"
                strokeWidth="0.65"
                strokeDasharray="1.8,1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.72"
              />

              {/* Subtle Road Spine Label */}
              <text x="48" y="75" textAnchor="middle" fontSize="1.9" fill="#6b563f" fontFamily="Plus Jakarta Sans, sans-serif">
                Ratchadamnoen &amp; Nakhon Nai Rd.
              </text>

              {/* Compass Rose */}
              <g transform="translate(8, 12)" opacity="0.82">
                <circle cx="0" cy="0" r="4.5" fill="#fcf7ee" fillOpacity="0.9" stroke="#a6957c" strokeWidth="0.35" />
                <polygon points="0,-3.2 0.9,0 0,-0.4 -0.9,0" fill="#145a52" />
                <polygon points="0,3.2 0.9,0 0,0.4 -0.9,0" fill="#9c3d28" opacity="0.7" />
                <text x="0" y="-5.2" textAnchor="middle" fontSize="2" fontWeight="600" fill="#145a52">N</text>
              </g>

              {/* Interactive Attraction Pins */}
              {ATTRACTIONS.map((place) => {
                const isActive = place.id === selected.id;
                const labelOffsetY = place.id === 'naga-fountain' ? -4.8 : place.id === 'tang-kuan-hill' ? -4.8 : 6.2;
                const labelAnchor =
                  place.id === 'old-town'
                    ? 'start'
                    : place.id === 'chalatat-beach'
                    ? 'end'
                    : 'middle';
                const labelX =
                  place.id === 'old-town'
                    ? place.mapPosition.x - 1
                    : place.id === 'chalatat-beach'
                    ? place.mapPosition.x + 1
                    : place.mapPosition.x;

                return (
                  <g
                    key={place.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedId(place.id)}
                    role="button"
                    tabIndex={0}
                    aria-label={place.nameEn}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedId(place.id);
                      }
                    }}
                  >
                    {isActive && (
                      <circle
                        cx={place.mapPosition.x}
                        cy={place.mapPosition.y}
                        r="4.3"
                        fill="#9c3d28"
                        opacity="0.2"
                      />
                    )}
                    <circle
                      cx={place.mapPosition.x}
                      cy={place.mapPosition.y}
                      r={isActive ? 3 : 2.3}
                      fill={isActive ? '#9c3d28' : '#145a52'}
                      stroke="#fcf7ee"
                      strokeWidth="0.7"
                    />
                    <text
                      x={place.mapPosition.x}
                      y={place.mapPosition.y + 0.9}
                      textAnchor="middle"
                      fontSize="2.2"
                      fontWeight="600"
                      fill="#ffffff"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                    >
                      {place.order.replace('0', '')}
                    </text>

                    <text
                      x={labelX}
                      y={place.mapPosition.y + labelOffsetY}
                      textAnchor={labelAnchor}
                      fontSize="2.35"
                      fontWeight={isActive ? '700' : '600'}
                      fill={isActive ? '#2b2118' : '#2d4742'}
                      fontFamily="Plus Jakarta Sans, sans-serif"
                      style={{ paintOrder: 'stroke', stroke: '#fcf7ee', strokeWidth: '0.9px' }}
                    >
                      {place.nameEn}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Quick Pin Selector Bar */}
            <div className="bg-[#fffdf8]/95 border-t border-[#b9ccc5] px-4 py-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
              {ATTRACTIONS.map((place) => {
                const isActive = place.id === selected.id;
                return (
                  <button
                    key={place.id}
                    type="button"
                    onClick={() => setSelectedId(place.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#9c3d28] text-white'
                        : 'bg-[#f3e8d6] text-[#2b2118] hover:bg-[#e2efec] hover:text-[#145a52]'
                    }`}
                  >
                    {place.order}. {place.nameEn}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Destination Directions Panel */}
          <div className="lg:col-span-5 bg-[#fffdf8] border border-[#d9c5a6] rounded-xl p-6 lg:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#eadbc3]">
                <div>
                  <p className="text-xs font-semibold text-[#9c3d28] mb-1">
                    Stop {selected.order} · {selected.categoryLabelEn}
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-[#2b2118]">
                    {selected.nameEn}
                  </h3>
                </div>
                <AudioNarratorButton
                  id={`map-${selected.id}`}
                  text={`${selected.nameEn}. ${selected.directionsEn}`}
                  label="Listen"
                  variant="subtle"
                />
              </div>

              {/* Coordinates & Travel Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 border-b border-[#eadbc3]">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-[#665340] mb-1">
                    <MapPin className="w-3.5 h-3.5 text-[#145a52]" strokeWidth={1.8} />
                    <span>GPS Coordinates</span>
                  </div>
                  <p className="font-mono text-sm font-medium text-[#2b2118] tabular-nums">
                    {selected.coordinates.lat.toFixed(4)}° N, {selected.coordinates.lng.toFixed(4)}° E
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-[#665340] mb-1">
                    <Clock className="w-3.5 h-3.5 text-[#145a52]" strokeWidth={1.8} />
                    <span>From Old Town</span>
                  </div>
                  <p className="text-sm font-medium text-[#2b2118]">
                    {selected.travelMinutesFromOldTown}
                  </p>
                </div>
              </div>

              {/* Directions */}
              <div className="py-5 space-y-3">
                <p className="text-xs font-semibold text-[#2b2118]">How to Get There</p>
                <p className="text-sm text-[#2b2118] leading-relaxed">{selected.directionsEn}</p>
                <div className="pt-2 text-xs text-[#665340] space-y-1">
                  <p>
                    <strong className="text-[#2b2118]">Opening Hours:</strong> {selected.openHoursEn}
                  </p>
                  <p>
                    <strong className="text-[#2b2118]">Admission:</strong> {selected.admissionEn}
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-5 border-t border-[#eadbc3]">
              <a
                href={selected.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#145a52] rounded-md hover:bg-[#0e433d] transition-colors whitespace-nowrap"
              >
                <Navigation className="w-4 h-4" strokeWidth={1.8} />
                <span>Open Google Maps</span>
              </a>
              <a
                href={selected.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#2b2118] bg-[#f3e8d6] rounded-md hover:bg-[#e2efec] hover:text-[#145a52] transition-colors whitespace-nowrap"
              >
                <ExternalLink className="w-4 h-4" strokeWidth={1.8} />
                <span>View Pin</span>
              </a>
              <button
                type="button"
                onClick={() => onOpenQr(selected)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#2b2118] border border-[#d9c5a6] rounded-md hover:border-[#145a52] hover:text-[#145a52] transition-colors whitespace-nowrap cursor-pointer"
              >
                <QrCode className="w-4 h-4" strokeWidth={1.8} />
                <span>QR</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
