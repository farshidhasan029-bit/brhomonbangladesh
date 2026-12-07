import { useState } from 'react';
import { ArrowRight, Compass, MapPin, Sparkles, X } from 'lucide-react';
import { Destination } from '../data/destinations';
import { Lang } from '../i18n/translations';

interface RegionalDestinationsExplorerProps {
  destinations: Destination[];
  activeDivision: string;
  onSelectDivision: (division: string) => void;
  onInspectDestination: (dest: Destination) => void;
  lang: Lang;
  variant?: 'dropdown' | 'section';
  onClose?: () => void;
}

interface RegionMeta {
  id: string;
  divisionName: string;
  divisionNameBn: string;
  label: string;
  labelBn: string;
  centerText: { x: number; y: number };
  path: string;
  signatureDest: string;
  description: string;
  descriptionBn: string;
}

const REGION_METAS: RegionMeta[] = [
  {
    id: 'north',
    divisionName: 'Rangpur',
    divisionNameBn: 'রংপুর',
    label: 'North (Rangpur)',
    labelBn: 'উত্তর (রংপুর)',
    centerText: { x: 125, y: 70 },
    path: 'M 100,30 C 128,12 155,18 170,40 C 166,66 178,85 160,105 C 136,112 115,95 95,88 C 84,68 92,45 100,30 Z',
    signatureDest: 'Teesta River Basin & Kantajew Temple',
    description: 'Ancient terracotta architecture, Kantajew temple & northern silk plains.',
    descriptionBn: 'কান্তজীউ মন্দির, তিস্তা নদী ও উত্তরাঞ্চলের ঐতিহাসিক টেরাকোটা ঐতিহ্য।',
  },
  {
    id: 'north-west',
    divisionName: 'Rajshahi',
    divisionNameBn: 'রাজশাহী',
    label: 'West (Rajshahi)',
    labelBn: 'পশ্চিম (রাজশাহী)',
    centerText: { x: 108, y: 148 },
    path: 'M 95,92 C 115,98 135,108 156,108 C 150,136 155,162 144,186 C 118,196 94,190 74,175 C 64,142 74,112 95,92 Z',
    signatureDest: 'Somapura Mahavihara & Puthia',
    description: 'UNESCO World Heritage Buddhist vihara, silk guilds and mango orchards.',
    descriptionBn: 'সোমপুর মহাবিহার, পুঠিয়ার রাজবাড়ি ও বরেন্দ্র অঞ্চলের ঐতিহ্য।',
  },
  {
    id: 'north-central',
    divisionName: 'Mymensingh',
    divisionNameBn: 'ময়মনসিংহ',
    label: 'North Central',
    labelBn: 'উত্তর-মধ্য (ময়মনসিংহ)',
    centerText: { x: 198, y: 98 },
    path: 'M 166,42 C 190,38 220,44 236,66 C 240,92 232,116 220,136 C 194,146 174,136 160,116 C 158,88 154,64 166,42 Z',
    signatureDest: 'Garo Foothills & Susang Durgapur',
    description: 'Birishiri ceramic lakes, indigenous Garo culture & Shomeshwari river.',
    descriptionBn: 'সুসং দুর্গাপুরের চিনামাটির পাহাড়, গারো সংস্কৃতি ও সোমেশ্বরী নদী।',
  },
  {
    id: 'north-east',
    divisionName: 'Sylhet',
    divisionNameBn: 'সিলেট',
    label: 'North East (Sylhet)',
    labelBn: 'উত্তর-পূর্ব (সিলেট)',
    centerText: { x: 278, y: 130 },
    path: 'M 236,66 C 272,60 306,76 322,106 C 330,136 316,166 295,186 C 264,192 244,176 228,150 C 228,118 228,88 236,66 Z',
    signatureDest: 'Tanguar Haor & Sreemangal Tea',
    description: 'Endless rolling emerald tea estates, Ratargul swamp forest & monsoon houseboats.',
    descriptionBn: 'সবুজ চা বাগান, টাঙ্গুয়ার হাওর ও রাতারগুলের জলাবন।',
  },
  {
    id: 'central',
    divisionName: 'Dhaka',
    divisionNameBn: 'ঢাকা',
    label: 'Central (Dhaka)',
    labelBn: 'কেন্দ্রীয় (ঢাকা)',
    centerText: { x: 188, y: 195 },
    path: 'M 156,118 C 180,124 214,134 226,146 C 236,176 230,206 224,232 C 204,250 174,250 154,234 C 144,204 144,162 156,118 Z',
    signatureDest: 'Lalbagh Fort & Sonargaon',
    description: 'Mughal riverfront capital, artisan muslin heritage & Padma confluences.',
    descriptionBn: 'সোনারগাঁ পানাম নগরী, লালবাগ কেল্লা ও বুড়িগঙ্গার ঐতিহাসিক ঢাকা।',
  },
  {
    id: 'south-west',
    divisionName: 'Khulna',
    divisionNameBn: 'খুলনা',
    label: 'South West (Khulna)',
    labelBn: 'দক্ষিণ-পশ্চিম (খুলনা)',
    centerText: { x: 110, y: 280 },
    path: 'M 74,178 C 104,188 138,194 148,224 C 154,254 148,284 138,344 C 108,358 84,338 68,304 C 58,264 64,214 74,178 Z',
    signatureDest: 'Sundarbans Mangrove Forest',
    description: 'Largest mangrove delta on earth, Royal Bengal tigers & quiet tidal creeks.',
    descriptionBn: 'বিশ্বের বৃহত্তম ম্যানগ্রোভ সুন্দরবন, রয়েল বেঙ্গল টাইগার ও কোটকার মোহনা।',
  },
  {
    id: 'south',
    divisionName: 'Barishal',
    divisionNameBn: 'বরিশাল',
    label: 'South (Barishal)',
    labelBn: 'দক্ষিণ (বরিশাল)',
    centerText: { x: 182, y: 310 },
    path: 'M 154,238 C 178,244 208,238 214,264 C 218,298 214,334 194,364 C 168,364 154,338 144,308 C 144,284 144,258 154,238 Z',
    signatureDest: 'Kuakata Daughter of Sea',
    description: 'Rare panoramic beach where you watch sunrise and sunset melt into the ocean.',
    descriptionBn: 'সাগরকন্যা কুয়াকাটা সৈকত, ভাসমান পেয়ারা বাজার ও চর কুকরি-মুকরি।',
  },
  {
    id: 'south-east',
    divisionName: 'Chattogram',
    divisionNameBn: 'চট্টগ্রাম',
    label: 'South East (Chattogram)',
    labelBn: 'দক্ষিণ-পূর্ব (চট্টগ্রাম)',
    centerText: { x: 265, y: 275 },
    path: 'M 228,154 C 258,174 284,194 294,228 C 314,268 304,318 298,374 C 294,418 280,438 270,428 C 260,388 254,338 244,298 C 234,264 218,238 218,214 C 218,184 224,168 228,154 Z',
    signatureDest: 'Sajek, Cox’s Bazar & Saint Martin’s',
    description: 'Longest natural sea beach, misty Kasalong ridges & southern coral reef.',
    descriptionBn: 'কক্সবাজার সমুদ্র সৈকত, সাজেক মেঘের উপত্যকা, বান্দরবান ও সেন্ট মার্টিন।',
  },
];

// Premier curated destinations matching "Top Destinations"
const TOP_DESTINATION_SLUGS = [
  { slug: 'coxs-bazar', label: "Cox's Bazar & Inani", labelBn: 'কক্সবাজার ও ইনানী' },
  { slug: 'saint-martins', label: "Saint Martin's Island", labelBn: 'সেন্ট মার্টিন প্রবাল দ্বীপ' },
  { slug: 'sajek-valley', label: 'Sajek Valley (Cloud Ridge)', labelBn: 'সাজেক ভ্যালি (মেঘের রাজ্য)' },
  { slug: 'sreemangal-tea', label: 'Sreemangal Tea Terraces', labelBn: 'শ্রীমঙ্গল চা বাগান' },
  { slug: 'tanguar-haor', label: 'Tanguar Haor Wetland', labelBn: 'টাঙ্গুয়ার হাওর' },
  { slug: 'nafakhum-remakri', label: 'Bandarban & Nafakhum', labelBn: 'বান্দরবান ও নাফাখুম' },
  { slug: 'kuakata-beach', label: 'Kuakata (Daughter of Sea)', labelBn: 'কুয়াকাটা সাগরকন্যা' },
  { slug: 'sundarbans-reserve', label: 'Sundarbans Mangrove', labelBn: 'সুন্দরবন ম্যানগ্রোভ' },
];

export function RegionalDestinationsExplorer({
  destinations,
  activeDivision,
  onSelectDivision,
  onInspectDestination,
  lang,
  variant = 'section',
  onClose,
}: RegionalDestinationsExplorerProps) {
  const [hoveredDivision, setHoveredDivision] = useState<string | null>(null);

  // Active highlighted division on map & list
  const highlighted = hoveredDivision || (activeDivision !== 'all' ? activeDivision : null);

  const activeMeta = REGION_METAS.find(
    (m) => m.divisionName.toLowerCase() === (highlighted?.toLowerCase() || '')
  );

  const getDestinationCount = (divName: string) => {
    return destinations.filter((d) => d.division.toLowerCase() === divName.toLowerCase()).length;
  };

  const handleSelectTopDest = (slug: string) => {
    const target = destinations.find((d) => d.slug === slug || d.id === slug);
    if (target) {
      onInspectDestination(target);
      onClose?.();
    }
  };

  const isDropdown = variant === 'dropdown';

  return (
    <div
      className={`w-full bg-white transition-all ${
        isDropdown
          ? 'p-6 sm:p-8 border-b border-slate-200 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200'
          : 'p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs'
      }`}
    >
      <div className="max-w-[1200px] mx-auto">
        {/* Optional Dropdown Header Row */}
        {isDropdown && (
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="font-display text-sm font-semibold text-slate-900 tracking-tight">
                {lang === 'bn' ? 'বাংলাদেশ পর্যটন অন্বেষণ' : 'Explore Bangladesh By Region'}
              </span>
              <span className="text-xs text-slate-500">
                · {lang === 'bn' ? '৮টি বিভাগ ও শীর্ষ গন্তব্য' : '8 Divisions & Premier Destinations'}
              </span>
            </div>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close destinations menu"
                className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* 3-Column Core Grid (Matching Tourism Thailand reference) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Column 1: Top Destinations */}
          <div className="md:col-span-4 lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-bold tracking-tight text-rose-600">
                {lang === 'bn' ? 'শীর্ষ গন্তব্যসমূহ' : 'Top Destinations'}
              </h3>
            </div>

            <ul className="space-y-2.5">
              {TOP_DESTINATION_SLUGS.map((item) => {
                const foundDest = destinations.find(
                  (d) => d.slug === item.slug || d.id === item.slug
                );
                const isHovered =
                  foundDest &&
                  hoveredDivision?.toLowerCase() === foundDest.division.toLowerCase();

                return (
                  <li key={item.slug}>
                    <button
                      type="button"
                      onClick={() => handleSelectTopDest(item.slug)}
                      onMouseEnter={() => {
                        if (foundDest) setHoveredDivision(foundDest.division);
                      }}
                      onMouseLeave={() => setHoveredDivision(null)}
                      className={`group flex items-center gap-3 text-left w-full py-1 text-sm sm:text-base font-bold transition-all cursor-pointer ${
                        isHovered
                          ? 'text-rose-600 translate-x-1'
                          : 'text-slate-900 hover:text-rose-600 hover:translate-x-1'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 transition-all ${
                          isHovered
                            ? 'bg-rose-600 ring-2 ring-rose-300'
                            : 'bg-slate-900 group-hover:bg-rose-600'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{lang === 'bn' ? item.labelBn : item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Column 2: By Category / Divisions */}
          <div className="md:col-span-4 lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-bold tracking-tight text-rose-600">
                {lang === 'bn' ? 'ক্যাটাগরি ও বিভাগ অনুযায়ী' : 'By Category'}
              </h3>
            </div>

            <ul className="space-y-2.5">
              {/* All Regions Option */}
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onSelectDivision('all');
                    onClose?.();
                  }}
                  onMouseEnter={() => setHoveredDivision(null)}
                  className={`group flex items-center gap-3 text-left w-full py-1 text-sm sm:text-base font-bold transition-all cursor-pointer ${
                    activeDivision === 'all'
                      ? 'text-rose-600'
                      : 'text-slate-900 hover:text-rose-600 hover:translate-x-1'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 transition-all ${
                      activeDivision === 'all'
                        ? 'bg-rose-600 ring-2 ring-rose-300'
                        : 'bg-slate-900 group-hover:bg-rose-600'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{lang === 'bn' ? 'সমগ্র বাংলাদেশ (সব বিভাগ)' : 'All Regions'}</span>
                </button>
              </li>

              {/* Individual Division Options */}
              {REGION_METAS.map((reg) => {
                const isActive =
                  activeDivision.toLowerCase() === reg.divisionName.toLowerCase();
                const isHovered =
                  hoveredDivision?.toLowerCase() === reg.divisionName.toLowerCase();
                const count = getDestinationCount(reg.divisionName);

                return (
                  <li key={reg.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectDivision(reg.divisionName);
                        onClose?.();
                      }}
                      onMouseEnter={() => setHoveredDivision(reg.divisionName)}
                      onMouseLeave={() => setHoveredDivision(null)}
                      className={`group flex items-center justify-between text-left w-full py-1 text-sm sm:text-base font-bold transition-all cursor-pointer ${
                        isActive || isHovered
                          ? 'text-rose-600 translate-x-1'
                          : 'text-slate-900 hover:text-rose-600 hover:translate-x-1'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 transition-all ${
                            isActive || isHovered
                              ? 'bg-rose-600 ring-2 ring-rose-300'
                              : 'bg-slate-900 group-hover:bg-rose-600'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="truncate">
                          {lang === 'bn' ? reg.divisionNameBn : reg.divisionName}
                        </span>
                      </div>

                      {count > 0 && (
                        <span className="text-xs font-semibold text-slate-400 group-hover:text-rose-500 tabular-nums ml-2">
                          {count}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Column 3: Interactive SVG Regional Map */}
          <div className="md:col-span-4 lg:col-span-4 flex flex-col items-center justify-center space-y-3">
            <div className="relative w-full max-w-[320px] aspect-[4/5] bg-rose-50/20 rounded-2xl p-2 border border-rose-100 flex items-center justify-center">
              <svg
                viewBox="0 0 360 470"
                className="w-full h-full drop-shadow-md overflow-visible select-none"
                aria-label="Interactive Bangladesh Regional Map"
              >
                <defs>
                  {/* Subtle Map drop shadow */}
                  <filter id="banglaShadow" x="-10%" y="-10%" width="130%" height="130%">
                    <feDropShadow dx="0" dy="4" stdDeviation="4" floodOpacity="0.12" />
                  </filter>
                </defs>

                {/* Render Bangladesh Division Polygons */}
                {REGION_METAS.map((reg) => {
                  const isRegActive =
                    activeDivision.toLowerCase() === reg.divisionName.toLowerCase();
                  const isRegHovered =
                    hoveredDivision?.toLowerCase() === reg.divisionName.toLowerCase();
                  const count = getDestinationCount(reg.divisionName);

                  return (
                    <g
                      key={reg.id}
                      className="cursor-pointer transition-transform duration-150"
                      onClick={() => {
                        onSelectDivision(reg.divisionName);
                        onClose?.();
                      }}
                      onMouseEnter={() => setHoveredDivision(reg.divisionName)}
                      onMouseLeave={() => setHoveredDivision(null)}
                    >
                      <path
                        d={reg.path}
                        className={`transition-all duration-200 ${
                          isRegHovered
                            ? 'fill-rose-500 stroke-rose-600 stroke-2 filter brightness-105'
                            : isRegActive
                            ? 'fill-rose-300 stroke-rose-500 stroke-2'
                            : 'fill-rose-100 hover:fill-rose-200 stroke-white stroke-2'
                        }`}
                      />

                      {/* Division Name Label on the map */}
                      <text
                        x={reg.centerText.x}
                        y={reg.centerText.y}
                        textAnchor="middle"
                        className={`text-[11px] font-bold tracking-tight pointer-events-none transition-colors select-none ${
                          isRegHovered
                            ? 'fill-white font-extrabold'
                            : isRegActive
                            ? 'fill-rose-950 font-extrabold'
                            : 'fill-slate-800'
                        }`}
                      >
                        {reg.divisionName}
                      </text>

                      {/* Subtle spot counter badge */}
                      {count > 0 && !isRegHovered && (
                        <circle
                          cx={reg.centerText.x + 28}
                          cy={reg.centerText.y - 4}
                          r="4"
                          className="fill-rose-500"
                        />
                      )}
                    </g>
                  );
                })}

                {/* Saint Martin's Island Dot */}
                <g
                  className="cursor-pointer"
                  onClick={() => handleSelectTopDest('saint-martins')}
                  onMouseEnter={() => setHoveredDivision('Chattogram')}
                  onMouseLeave={() => setHoveredDivision(null)}
                >
                  <circle cx="288" cy="445" r="4.5" className="fill-rose-600 stroke-white stroke-1" />
                  <text x="300" y="448" className="text-[9px] font-bold fill-slate-700">
                    St. Martin
                  </text>
                </g>
              </svg>
            </div>

            {/* Quiet preview detail below map */}
            <div className="w-full text-center px-2 min-h-[44px] flex flex-col items-center justify-center">
              {activeMeta ? (
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-rose-600 flex items-center justify-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{lang === 'bn' ? activeMeta.labelBn : activeMeta.label}</span>
                    <span className="text-slate-400 font-normal">
                      ({getDestinationCount(activeMeta.divisionName)} spots)
                    </span>
                  </p>
                  <p className="text-[11px] text-slate-500 truncate max-w-xs">
                    {lang === 'bn' ? activeMeta.descriptionBn : activeMeta.description}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  {lang === 'bn'
                    ? 'যেকোনো বিভাগ বা গন্তব্যে ক্লিক করে ফিল্টার করুন'
                    : 'Click any division or top destination to explore'}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
