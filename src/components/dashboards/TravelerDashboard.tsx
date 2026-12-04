import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BedDouble,
  Check,
  Download,
  FileText,
  FolderCheck,
  Globe,
  Map as MapIcon,
  MapPin,
  Plus,
  Search,
  ShieldAlert,
  Sparkles,
  TrainFront,
  UserCheck,
  WifiOff,
  X,
} from 'lucide-react';
import { Destination, RegionId, TravelPace } from '../../data/destinations';
import {
  CommunityPost,
  StayListing,
  TourGuide,
  TripQuoteRequest,
  WeatherAlert,
} from '../../data/bangladeshPlatformData';
import { Lang, TRANSLATIONS } from '../../i18n/translations';
import { SignedVoucherStamp } from '../../services/firestoreSync';
import { HomeSection } from '../Header';
import { PWAInstallButton } from '../PWAInstallButton';
import { ResilientImage } from '../ResilientImage';
import { BangladeshAtlas } from '../BangladeshAtlas';
import { MultiModalTransit } from '../MultiModalTransit';
import { SavedStayBooking, StaysSection } from '../StaysSection';
import { GuidesSection, SavedGuideBooking } from '../GuidesSection';
import { SafetyAndCommunitySection } from '../SafetyAndCommunitySection';
import { TripPlannerSection } from '../TripPlannerSection';

export type PlanTab = 'transit' | 'stays' | 'guides' | 'quote' | 'trips';

const HERO_CHAPTERS = [
  {
    id: 'sajek',
    label: '01. Sajek Mist',
    caption: 'Sajek Valley · Rangamati',
    detail: 'Military escort convoys at 10:30 AM & 3:00 PM',
    image: '/src/assets/images/hero_sajek_mist_1796364882378.jpg',
    alt: 'Morning mist floating below Sajek Valley timber cottages in Rangamati, Bangladesh',
  },
  {
    id: 'haor',
    label: '02. Tanguar Haor',
    caption: 'Tanguar Haor · Sunamganj',
    detail: 'Solar-backed wooden houseboats & wetland horizons',
    image: '/src/assets/images/dest_tanguar_haor_1796364884788.jpg',
    alt: 'Traditional wooden houseboat drifting across calm Tanguar Haor wetlands in Sunamganj',
  },
  {
    id: 'sundarbans',
    label: '03. Sundarbans',
    caption: 'Sundarbans Mangrove · Khulna',
    detail: 'Forest Department permitted river cruiser routes',
    image: '/src/assets/images/dest_sundarbans_1796364882812.jpg',
    alt: 'Quiet mangrove river creek inside the Sundarbans delta at sunrise',
  },
];

const REGION_TABS: { id: RegionId; label: string }[] = [
  { id: 'all', label: 'All Regions' },
  { id: 'hill-tracts', label: 'Hill Tracts' },
  { id: 'sylhet-haor', label: 'Sylhet & Haor' },
  { id: 'mangrove-delta', label: 'Sundarbans' },
  { id: 'coastal-islands', label: 'Coast' },
  { id: 'heritage-plains', label: 'Heritage' },
];

const PACE_OPTIONS: TravelPace[] = [
  'all',
  'Slow & Scenic',
  'Active Trek',
  'Cultural Immersion',
];

interface TravelerDashboardProps {
  lang: Lang;
  activeSection: HomeSection;
  onToggleLang: (next: Lang) => void;
  isOnline: boolean;
  installLabel: string;
  destinations: Destination[];
  selectedTripIds: string[];
  onToggleTrip: (id: string) => void;
  onResetTrips: () => void;
  onInspectDestination: (dest: Destination) => void;
  stays: StayListing[];
  stayBookings: SavedStayBooking[];
  onConfirmStayBooking: (booking: SavedStayBooking) => void;
  guides: TourGuide[];
  guideBookings: SavedGuideBooking[];
  onBookGuide: (booking: SavedGuideBooking) => void;
  onAcceptGuideCounter: (bookingId: string) => void;
  savedOfflineRoutes: string[];
  onSaveOfflineRoute: (summary: string) => void;
  weatherAlerts: WeatherAlert[];
  communityPosts: CommunityPost[];
  onAddPost: (region: string, question: string) => void;
  onAddReply: (postId: string, text: string) => void;
  tripQuotes: TripQuoteRequest[];
  onSubmitQuote: (quote: TripQuoteRequest) => void;
  onOpenVault: () => void;
  onSignVoucher?: (
    kind: 'stay' | 'guide',
    item: SavedStayBooking | SavedGuideBooking
  ) => Promise<SignedVoucherStamp | null>;
  navCommand?: { section: HomeSection; seq: number } | null;
}

type VoucherSelection =
  | { kind: 'stay'; item: SavedStayBooking }
  | { kind: 'guide'; item: SavedGuideBooking };

export function TravelerDashboard({
  lang,
  activeSection,
  onToggleLang,
  isOnline,
  installLabel,
  destinations,
  selectedTripIds,
  onToggleTrip,
  onResetTrips,
  onInspectDestination,
  stays,
  stayBookings,
  onConfirmStayBooking,
  guides,
  guideBookings,
  onBookGuide,
  onAcceptGuideCounter,
  savedOfflineRoutes,
  onSaveOfflineRoute,
  weatherAlerts,
  communityPosts,
  onAddPost,
  onAddReply,
  tripQuotes,
  onSubmitQuote,
  onOpenVault,
  onSignVoucher,
  navCommand,
}: TravelerDashboardProps) {
  const [heroChapterIdx, setHeroChapterIdx] = useState(0);
  const [focusedMapDestId, setFocusedMapDestId] = useState<string | null>(null);
  const [planTab, setPlanTab] = useState<PlanTab>('transit');

  const [activeRegion, setActiveRegion] = useState<RegionId>('all');
  const [activePace, setActivePace] = useState<TravelPace>('all');
  const [activeDivision, setActiveDivision] = useState<string>('all');
  const [activeDistrict, setActiveDistrict] = useState<string>('all');
  const [activeUpazila, setActiveUpazila] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [activeVoucher, setActiveVoucher] = useState<VoucherSelection | null>(null);
  const [voucherStamp, setVoucherStamp] = useState<SignedVoucherStamp | null>(null);
  const [voucherStampLoading, setVoucherStampLoading] = useState(false);
  const [voucherStampError, setVoucherStampError] = useState<string | null>(null);

  const t = TRANSLATIONS[lang];
  const activeHero = HERO_CHAPTERS[heroChapterIdx] ?? HERO_CHAPTERS[0];

  useEffect(() => {
    if (!navCommand) return;
    const id = navCommand.section === 'top' ? 'top' : navCommand.section;
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [navCommand]);

  const jumpToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const divisionOptions = useMemo(
    () => Array.from(new Set(destinations.map((d) => d.division))),
    [destinations]
  );

  const districtOptions = useMemo(() => {
    const scoped =
      activeDivision === 'all'
        ? destinations
        : destinations.filter((d) => d.division === activeDivision);
    return Array.from(new Set(scoped.map((d) => d.district)));
  }, [destinations, activeDivision]);

  const upazilaOptions = useMemo(() => {
    const scoped = destinations.filter(
      (d) =>
        (activeDivision === 'all' || d.division === activeDivision) &&
        (activeDistrict === 'all' || d.district === activeDistrict)
    );
    return Array.from(new Set(scoped.map((d) => d.upazila)));
  }, [destinations, activeDivision, activeDistrict]);

  const filteredDestinations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return destinations.filter((dest) => {
      const matchesRegion = activeRegion === 'all' || dest.regionId === activeRegion;
      const matchesPace = activePace === 'all' || dest.pace === activePace;
      const matchesDivision = activeDivision === 'all' || dest.division === activeDivision;
      const matchesDistrict = activeDistrict === 'all' || dest.district === activeDistrict;
      const matchesUpazila = activeUpazila === 'all' || dest.upazila === activeUpazila;
      const matchesQuery =
        q === '' ||
        dest.name.toLowerCase().includes(q) ||
        dest.nameBn.includes(searchQuery.trim()) ||
        dest.district.toLowerCase().includes(q) ||
        dest.upazila.toLowerCase().includes(q) ||
        dest.summary.toLowerCase().includes(q);
      return (
        matchesRegion &&
        matchesPace &&
        matchesDivision &&
        matchesDistrict &&
        matchesUpazila &&
        matchesQuery
      );
    });
  }, [
    destinations,
    activeRegion,
    activePace,
    activeDivision,
    activeDistrict,
    activeUpazila,
    searchQuery,
  ]);

  const selectedDestinationsList = useMemo(
    () => destinations.filter((d) => selectedTripIds.includes(d.id)),
    [destinations, selectedTripIds]
  );

  const totalOfflineSaved =
    savedOfflineRoutes.length + stayBookings.length + guideBookings.length;

  const totalBookingsCount = stayBookings.length + guideBookings.length;

  const hasActiveFilters =
    activeRegion !== 'all' ||
    activePace !== 'all' ||
    activeDivision !== 'all' ||
    activeDistrict !== 'all' ||
    activeUpazila !== 'all' ||
    searchQuery.trim() !== '';

  const resetAllFilters = () => {
    setActiveRegion('all');
    setActivePace('all');
    setActiveDivision('all');
    setActiveDistrict('all');
    setActiveUpazila('all');
    setSearchQuery('');
  };

  if (activeSection === 'live-map') {
    return (
      <div className="flex flex-col">
        <BangladeshAtlas
          destinations={destinations}
          activeRegion={activeRegion}
          focusedDestinationId={focusedMapDestId}
          onFocusDestination={setFocusedMapDestId}
          onSelectRegion={setActiveRegion}
          onJumpToExpeditions={() => jumpToSection('destinations')}
          onInspectDestination={onInspectDestination}
          lang={lang}
        />
      </div>
    );
  }

  if (activeSection === 'plan-trip') {
    return (
      <div className="flex flex-col">
        <div className="max-w-[1200px] w-full mx-auto px-4 sm:px-6 pt-10 pb-6">
          <p className="text-xs font-medium text-emerald-800 mb-1">Practical Journey Logistics</p>
          <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-slate-900">
            Trip Planner &amp; Booking Hub
          </h1>
        </div>

        <div className="max-w-[1200px] w-full mx-auto px-4 sm:px-6 pb-6">
          <div
            className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-xl w-fit"
            role="tablist"
            aria-label="Trip planning tools"
          >
            {(
              [
                { id: 'transit', label: 'Multi-Modal Transit' },
                { id: 'stays', label: 'Stays & Houseboats' },
                { id: 'guides', label: 'Verified Guides' },
                { id: 'quote', label: 'Custom Quote' },
                { id: 'trips', label: `My Trips (${totalBookingsCount})` },
              ] as { id: PlanTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={planTab === tab.id}
                onClick={() => setPlanTab(tab.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  planTab === tab.id
                    ? 'bg-emerald-800 text-white'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {planTab === 'transit' && (
          <MultiModalTransit lang={lang} onSaveOfflineRoute={onSaveOfflineRoute} />
        )}

        {planTab === 'stays' && (
          <StaysSection lang={lang} stays={stays} onConfirmBooking={onConfirmStayBooking} />
        )}

        {planTab === 'guides' && (
          <GuidesSection lang={lang} guides={guides} onBookGuide={onBookGuide} />
        )}

        {planTab === 'quote' && (
          <TripPlannerSection
            selectedIds={selectedTripIds}
            onToggleDestination={onToggleTrip}
            onResetSelection={onResetTrips}
            onSubmitQuote={onSubmitQuote}
          />
        )}

        {planTab === 'trips' && (
          <div className="py-12 border-t border-slate-200 bg-slate-50">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-xl font-semibold text-slate-900">
                      My Trips &amp; Transaction Vouchers
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Confirmed stay reservations, guide hires, counter-offers, and stamped digital
                      vouchers.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPlanTab('stays')}
                    className="text-xs font-medium text-emerald-800 hover:underline cursor-pointer"
                  >
                    + Reserve Stay or Guide
                  </button>
                </div>

                {stayBookings.length === 0 &&
                guideBookings.length === 0 &&
                tripQuotes.length === 0 ? (
                  <div className="py-10 text-center border border-slate-200 rounded-xl bg-slate-50 space-y-2">
                    <p className="text-sm font-medium text-slate-800">No active trips booked yet</p>
                    <p className="text-xs text-slate-500">
                      Reserve an eco-cottage, houseboat, or verified local guide to generate digital
                      vouchers.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 text-slate-500">
                        <tr>
                          <th className="py-2.5 pr-3 font-medium">Ref &amp; Voucher</th>
                          <th className="py-2.5 pr-3 font-medium">Trip Details</th>
                          <th className="py-2.5 pr-3 font-medium text-right">Amount</th>
                          <th className="py-2.5 font-medium text-right">Status &amp; Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {stayBookings.map((b) => (
                          <tr key={b.id} className="hover:bg-slate-50">
                            <td className="py-3 pr-3">
                              <p className="font-mono-tabular font-semibold text-slate-900">
                                {b.id}
                              </p>
                              <p className="font-mono-tabular text-[11px] text-slate-500">
                                {b.voucherCode}
                              </p>
                            </td>
                            <td className="py-3 pr-3">
                              <p className="font-medium text-slate-900">{b.stayName}</p>
                              <p className="text-[11px] text-slate-500">
                                {b.checkInDate} · {b.nights}N · {b.paymentMethod} ({b.transactionId})
                              </p>
                            </td>
                            <td className="py-3 pr-3 text-right font-mono-tabular">
                              ৳{b.advancePaidBdt.toLocaleString('en-US')}
                            </td>
                            <td className="py-3 text-right space-y-1">
                              <p className="font-medium text-emerald-800">{b.status}</p>
                              <button
                                type="button"
                                onClick={() => {
                                  setVoucherStamp(null);
                                  setVoucherStampError(null);
                                  setActiveVoucher({ kind: 'stay', item: b });
                                }}
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-800 hover:underline cursor-pointer"
                              >
                                <FileText className="w-3 h-3" aria-hidden="true" />
                                <span>Voucher</span>
                              </button>
                            </td>
                          </tr>
                        ))}

                        {guideBookings.map((g) => (
                          <tr key={g.id} className="hover:bg-slate-50">
                            <td className="py-3 pr-3">
                              <p className="font-mono-tabular font-semibold text-slate-900">
                                {g.id}
                              </p>
                              <p className="font-mono-tabular text-[11px] text-slate-500">
                                {g.voucherCode || 'VCH-GUIDE'}
                              </p>
                            </td>
                            <td className="py-3 pr-3">
                              <p className="font-medium text-slate-900">Guide: {g.guideName}</p>
                              <p className="text-[11px] text-slate-500">
                                {g.tripDate} · {g.groupSize} pax · Meetup: {g.meetupLocation}
                              </p>
                              {g.status === 'Countered' && g.counterFeeBdt && (
                                <p className="text-[11px] text-amber-800 font-medium mt-0.5">
                                  Counter Offer: ৳{g.counterFeeBdt.toLocaleString('en-US')}/day
                                  {g.counterNote ? ` (${g.counterNote})` : ''}
                                </p>
                              )}
                            </td>
                            <td className="py-3 pr-3 text-right font-mono-tabular">
                              ৳{(g.counterFeeBdt ?? g.rateBdt).toLocaleString('en-US')}/day
                            </td>
                            <td className="py-3 text-right space-y-1">
                              <p
                                className={`font-medium ${
                                  g.status === 'Countered'
                                    ? 'text-amber-800'
                                    : g.status === 'Declined'
                                    ? 'text-red-700'
                                    : 'text-emerald-800'
                                }`}
                              >
                                {g.status}
                              </p>
                              <div className="flex items-center justify-end gap-2">
                                {g.status === 'Countered' && (
                                  <button
                                    type="button"
                                    onClick={() => onAcceptGuideCounter(g.id)}
                                    className="px-2 py-0.5 text-[11px] font-medium bg-emerald-800 text-white rounded cursor-pointer whitespace-nowrap"
                                  >
                                    Accept Counter
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setVoucherStamp(null);
                                    setVoucherStampError(null);
                                    setActiveVoucher({ kind: 'guide', item: g });
                                  }}
                                  className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-800 hover:underline cursor-pointer"
                                >
                                  <FileText className="w-3 h-3" aria-hidden="true" />
                                  <span>Voucher</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Shortlisted Spots ({selectedDestinationsList.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => setPlanTab('quote')}
                    className="text-xs text-emerald-800 font-medium hover:underline cursor-pointer"
                  >
                    Build Quote
                  </button>
                </div>
                {selectedDestinationsList.length === 0 ? (
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Add spots from Destinations to review permit rules and checkpoint reminders here.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {selectedDestinationsList.map((d) => (
                      <div key={d.id} className="py-3 flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">
                            {lang === 'bn' ? d.nameBn : d.name}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                            {d.permitRules[0]}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onInspectDestination(d)}
                          className="text-xs font-medium text-emerald-800 hover:underline shrink-0 cursor-pointer"
                        >
                          Permits
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (activeSection === 'safety') {
    return (
      <div className="flex flex-col">
        <SafetyAndCommunitySection
          lang={lang}
          weatherAlerts={weatherAlerts}
          communityPosts={communityPosts}
          onAddPost={onAddPost}
          onAddReply={onAddReply}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {/* 1. TOURISM-BOARD CINEMATIC HERO + FLOATING QUICK PLANNER */}
      <section className="relative bg-slate-950 text-white">
        <div className="absolute inset-0 overflow-hidden">
          <img
            src={activeHero.image}
            alt={activeHero.alt}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-80 transition-opacity duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-950/50 to-slate-950/25" />
        </div>

        <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 pt-8 pb-20 md:pt-12 md:pb-24 space-y-10">
          {/* Quiet Hero Utility Strip (Language, Offline Vault & App Install) */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <p className="font-medium text-emerald-200 tracking-wide">{t.hero.kicker}</p>

            <div className="flex flex-wrap items-center gap-2">
              {!isOnline && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-950/80 border border-amber-400/40 text-amber-200 font-medium">
                  <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.toolbar.offlineBadge}</span>
                </span>
              )}

              <button
                type="button"
                onClick={onOpenVault}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FolderCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {t.toolbar.offlineVault} ({totalOfflineSaved})
                </span>
              </button>

              <div
                className="inline-flex items-center p-0.5 bg-white/10 border border-white/20 rounded-lg"
                role="group"
                aria-label="Language switch"
              >
                <button
                  type="button"
                  onClick={() => onToggleLang('en')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    lang === 'en' ? 'bg-white text-slate-900' : 'text-white/85 hover:text-white'
                  }`}
                >
                  <Globe className="w-3 h-3" aria-hidden="true" />
                  <span>EN</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleLang('bn')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    lang === 'bn' ? 'bg-white text-slate-900' : 'text-white/85 hover:text-white'
                  }`}
                >
                  বাংলা
                </button>
              </div>

              <PWAInstallButton label={installLabel} />
            </div>
          </div>

          {/* Focal Hero Story */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-4">
              <h1
                className="font-display font-semibold tracking-tight text-white text-balance leading-[1.08]"
                style={{ fontSize: 'clamp(2.2rem, 4.2vw, 3.65rem)' }}
              >
                {t.hero.headline}
              </h1>
              <p className="text-sm sm:text-base text-slate-200 max-w-xl leading-relaxed">
                {t.hero.subhead}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => jumpToSection('destinations')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-950 bg-white hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{t.hero.primaryCta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlanTab('transit');
                    jumpToSection('plan-trip');
                  }}
                  className="text-sm font-medium text-white/90 hover:text-white underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  {t.hero.secondaryCta}
                </button>
              </div>
            </div>

            {/* Quiet 3-Chapter Backdrop Switcher */}
            <div className="lg:col-span-4 flex flex-col lg:items-end gap-2">
              <p className="text-xs font-medium text-white">{activeHero.caption}</p>
              <p className="text-xs text-slate-300 lg:text-right">{activeHero.detail}</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {HERO_CHAPTERS.map((chap, idx) => (
                  <button
                    key={chap.id}
                    type="button"
                    onClick={() => setHeroChapterIdx(idx)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      idx === heroChapterIdx
                        ? 'bg-emerald-700 text-white'
                        : 'bg-white/15 text-slate-200 hover:bg-white/25'
                    }`}
                  >
                    {chap.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Floating White Quick Planner Card (Tourism Thailand style) */}
      <div className="max-w-[1140px] w-full mx-auto px-4 sm:px-6 -mt-10 relative z-20">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Where in Bangladesh?"
                aria-label="Search Bangladesh destinations"
                className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>

            <select
              aria-label={t.discovery.divisionLabel}
              value={activeDivision}
              onChange={(e) => {
                setActiveDivision(e.target.value);
                setActiveDistrict('all');
                setActiveUpazila('all');
              }}
              className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            >
              <option value="all">{t.discovery.allDivisions}</option>
              {divisionOptions.map((div) => (
                <option key={div} value={div}>
                  {div} Division
                </option>
              ))}
            </select>

            <select
              aria-label={t.discovery.districtLabel}
              value={activeDistrict}
              onChange={(e) => {
                setActiveDistrict(e.target.value);
                setActiveUpazila('all');
              }}
              className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            >
              <option value="all">{t.discovery.allDistricts}</option>
              {districtOptions.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>

            <select
              aria-label="Travel pace"
              value={activePace}
              onChange={(e) => setActivePace(e.target.value as TravelPace)}
              className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            >
              {PACE_OPTIONS.map((pace) => (
                <option key={pace} value={pace}>
                  {pace === 'all' ? 'All Travel Styles' : pace}
                </option>
              ))}
            </select>
          </div>

          {/* Clean 1-Click Direct Jump Links across Every Feature */}
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => jumpToSection('live-map')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-800 font-medium border border-slate-200 whitespace-nowrap cursor-pointer"
              >
                <MapIcon className="w-3.5 h-3.5 text-emerald-800" aria-hidden="true" />
                <span>Live Google Map</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlanTab('transit');
                  jumpToSection('plan-trip');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-800 font-medium border border-slate-200 whitespace-nowrap cursor-pointer"
              >
                <TrainFront className="w-3.5 h-3.5 text-emerald-800" aria-hidden="true" />
                <span>Multi-Modal Transit</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlanTab('stays');
                  jumpToSection('plan-trip');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-800 font-medium border border-slate-200 whitespace-nowrap cursor-pointer"
              >
                <BedDouble className="w-3.5 h-3.5 text-emerald-800" aria-hidden="true" />
                <span>Stays &amp; Houseboats</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlanTab('guides');
                  jumpToSection('plan-trip');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-800 font-medium border border-slate-200 whitespace-nowrap cursor-pointer"
              >
                <UserCheck className="w-3.5 h-3.5 text-emerald-800" aria-hidden="true" />
                <span>Verified Guides</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlanTab('quote');
                  jumpToSection('plan-trip');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-800 font-medium border border-slate-200 whitespace-nowrap cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-800" aria-hidden="true" />
                <span>Custom Quote</span>
              </button>
              <button
                type="button"
                onClick={() => jumpToSection('safety')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-800 font-medium border border-slate-200 whitespace-nowrap cursor-pointer"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-emerald-800" aria-hidden="true" />
                <span>Safety &amp; SOS</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setPlanTab('trips');
                jumpToSection('plan-trip');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white font-medium whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>My Trips &amp; Vouchers ({totalBookingsCount})</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. VERIFIED DESTINATIONS HIGHLIGHTS */}
      <section id="destinations" className="py-16 md:py-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-emerald-800 mb-1.5">{t.discovery.kicker}</p>
              <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
                {t.discovery.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => jumpToSection('live-map')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-700/30 rounded-xl whitespace-nowrap shrink-0 cursor-pointer w-fit"
            >
              <MapIcon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Open Live Google Map Below</span>
            </button>
          </div>

          <div className="space-y-6">
              {/* Calm Single-Row Region & Upazila Filter */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div
                  className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
                  role="tablist"
                  aria-label="Filter destinations by region"
                >
                  {REGION_TABS.map((tab) => {
                    const active = activeRegion === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveRegion(tab.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs">
                  {upazilaOptions.length > 0 && (
                    <select
                      aria-label={t.discovery.upazilaLabel}
                      value={activeUpazila}
                      onChange={(e) => setActiveUpazila(e.target.value)}
                      className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg font-medium text-slate-700"
                    >
                      <option value="all">{t.discovery.allUpazilas}</option>
                      {upazilaOptions.map((upz) => (
                        <option key={upz} value={upz}>
                          {upz}
                        </option>
                      ))}
                    </select>
                  )}

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="text-emerald-800 font-medium hover:underline cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
              </div>

              {filteredDestinations.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
                  <p className="font-display text-lg font-medium text-slate-900">
                    No destinations match your selected filters
                  </p>
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="px-4 py-2 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg cursor-pointer"
                  >
                    Show All Destinations
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                  {filteredDestinations.map((dest) => {
                    const isAdded = selectedTripIds.includes(dest.id);
                    const displayName = lang === 'bn' ? dest.nameBn : dest.name;
                    const displayDistrict = lang === 'bn' ? dest.districtBn : dest.district;
                    const displayUpazila = lang === 'bn' ? dest.upazilaBn : dest.upazila;
                    const displaySummary = lang === 'bn' ? dest.summaryBn : dest.summary;

                    return (
                      <article
                        key={dest.id}
                        className="group bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-colors"
                      >
                        <div>
                          <button
                            type="button"
                            onClick={() => onInspectDestination(dest)}
                            className="block w-full text-left cursor-pointer"
                          >
                            <ResilientImage
                              src={dest.image}
                              alt={dest.imageAlt}
                              caption={displayName}
                              subtitle={dest.kicker}
                              className="aspect-[4/3]"
                              imgClassName="group-hover:scale-[1.03]"
                            />
                          </button>

                          <div className="p-5 space-y-2.5">
                            <p className="text-xs text-slate-500">
                              {dest.division} · {displayDistrict} · {displayUpazila}
                            </p>
                            <button
                              type="button"
                              onClick={() => onInspectDestination(dest)}
                              className="text-left block cursor-pointer"
                            >
                              <h3 className="font-display text-xl font-semibold text-slate-900 group-hover:text-emerald-800 transition-colors">
                                {displayName}
                              </h3>
                            </button>
                            <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                              {displaySummary}
                            </p>
                            <p className="text-xs text-emerald-900 font-medium pt-1 line-clamp-1">
                              {dest.liveCondition}
                            </p>
                            <p className="text-[11px] text-slate-500 line-clamp-1">
                              {dest.bestWindow} · {dest.permitRules[0]}
                            </p>
                          </div>
                        </div>

                        <div className="px-5 pb-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                          <p className="font-mono-tabular text-sm font-semibold text-slate-900">
                            ৳{dest.priceBdt.toLocaleString('en-US')}{' '}
                            <span className="text-[11px] font-normal text-slate-500">
                              / {dest.durationDays}D
                            </span>
                          </p>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setFocusedMapDestId(dest.id);
                                jumpToSection('live-map');
                              }}
                              title="Show on Live Google Map"
                              aria-label={`Show ${displayName} on Live Google Map`}
                              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border bg-white border-slate-200 text-slate-600 hover:text-emerald-800 hover:bg-slate-50 cursor-pointer"
                            >
                              <MapPin className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleTrip(dest.id)}
                              aria-label={isAdded ? 'Remove from trip' : 'Add to trip'}
                              className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border cursor-pointer ${
                                isAdded
                                  ? 'bg-emerald-50 border-emerald-700 text-emerald-800'
                                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                              }`}
                            >
                              {isAdded ? (
                                <Check className="w-4 h-4" />
                              ) : (
                                <Plus className="w-4 h-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => onInspectDestination(dest)}
                              className="px-3.5 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              Permits &amp; Guide
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
        </div>
      </section>

      {/* 2B. ALWAYS-VISIBLE LIVE GOOGLE MAPS EXPLORER */}
      <BangladeshAtlas
        destinations={destinations}
        activeRegion={activeRegion}
        focusedDestinationId={focusedMapDestId}
        onFocusDestination={setFocusedMapDestId}
        onSelectRegion={setActiveRegion}
        onJumpToExpeditions={() => jumpToSection('destinations')}
        onInspectDestination={onInspectDestination}
        lang={lang}
      />

      {/* 3. PLAN YOUR JOURNEY HUB (TRANSIT, STAYS, GUIDES, QUOTE & MY TRIPS) */}
      <section id="plan-trip" className="bg-white border-t border-slate-200 pt-14">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-emerald-800 mb-1.5">
              Practical Journey Logistics
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-slate-900">
              Plan Your Trip
            </h2>
          </div>

          {/* 5 Focused Tabs — Keeping Page Calm While Preserving Every Capability */}
          <div
            className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-xl w-fit"
            role="tablist"
            aria-label="Trip planning tools"
          >
            {(
              [
                { id: 'transit', label: 'Multi-Modal Transit' },
                { id: 'stays', label: 'Stays & Houseboats' },
                { id: 'guides', label: 'Verified Guides' },
                { id: 'quote', label: 'Custom Quote' },
                { id: 'trips', label: `My Trips (${totalBookingsCount})` },
              ] as { id: PlanTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={planTab === tab.id}
                onClick={() => setPlanTab(tab.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  planTab === tab.id
                    ? 'bg-emerald-800 text-white'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {planTab === 'transit' && (
          <MultiModalTransit lang={lang} onSaveOfflineRoute={onSaveOfflineRoute} />
        )}

        {planTab === 'stays' && (
          <StaysSection lang={lang} stays={stays} onConfirmBooking={onConfirmStayBooking} />
        )}

        {planTab === 'guides' && (
          <GuidesSection lang={lang} guides={guides} onBookGuide={onBookGuide} />
        )}

        {planTab === 'quote' && (
          <TripPlannerSection
            selectedIds={selectedTripIds}
            onToggleDestination={onToggleTrip}
            onResetSelection={onResetTrips}
            onSubmitQuote={onSubmitQuote}
          />
        )}

        {planTab === 'trips' && (
          <div className="py-12 border-t border-slate-200 bg-slate-50">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Persistent Bookings & Transaction Vouchers */}
              <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-xl font-semibold text-slate-900">
                      My Trips &amp; Transaction Vouchers
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Confirmed stay reservations, guide hires, counter-offers, and stamped digital
                      vouchers.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPlanTab('stays')}
                    className="text-xs font-medium text-emerald-800 hover:underline cursor-pointer"
                  >
                    + Reserve Stay or Guide
                  </button>
                </div>

                {stayBookings.length === 0 &&
                guideBookings.length === 0 &&
                tripQuotes.length === 0 ? (
                  <div className="py-10 text-center border border-slate-200 rounded-xl bg-slate-50 space-y-2">
                    <p className="text-sm font-medium text-slate-800">No active trips booked yet</p>
                    <p className="text-xs text-slate-500">
                      Reserve an eco-cottage, houseboat, or verified local guide to generate digital
                      vouchers.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 text-slate-500">
                        <tr>
                          <th className="py-2.5 pr-3 font-medium">Ref &amp; Voucher</th>
                          <th className="py-2.5 pr-3 font-medium">Trip Details</th>
                          <th className="py-2.5 pr-3 font-medium text-right">Amount</th>
                          <th className="py-2.5 font-medium text-right">Status &amp; Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {stayBookings.map((b) => (
                          <tr key={b.id} className="hover:bg-slate-50">
                            <td className="py-3 pr-3">
                              <p className="font-mono-tabular font-semibold text-slate-900">
                                {b.id}
                              </p>
                              <p className="font-mono-tabular text-[11px] text-slate-500">
                                {b.voucherCode}
                              </p>
                            </td>
                            <td className="py-3 pr-3">
                              <p className="font-medium text-slate-900">{b.stayName}</p>
                              <p className="text-[11px] text-slate-500">
                                {b.checkInDate} · {b.nights}N · {b.paymentMethod} ({b.transactionId})
                              </p>
                            </td>
                            <td className="py-3 pr-3 text-right font-mono-tabular">
                              ৳{b.advancePaidBdt.toLocaleString('en-US')}
                            </td>
                            <td className="py-3 text-right space-y-1">
                              <p className="font-medium text-emerald-800">{b.status}</p>
                              <button
                                type="button"
                                onClick={() => {
                                  setVoucherStamp(null);
                                  setVoucherStampError(null);
                                  setActiveVoucher({ kind: 'stay', item: b });
                                }}
                                className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-800 hover:underline cursor-pointer"
                              >
                                <FileText className="w-3 h-3" aria-hidden="true" />
                                <span>Voucher</span>
                              </button>
                            </td>
                          </tr>
                        ))}

                        {guideBookings.map((g) => (
                          <tr key={g.id} className="hover:bg-slate-50">
                            <td className="py-3 pr-3">
                              <p className="font-mono-tabular font-semibold text-slate-900">
                                {g.id}
                              </p>
                              <p className="font-mono-tabular text-[11px] text-slate-500">
                                {g.voucherCode || 'VCH-GUIDE'}
                              </p>
                            </td>
                            <td className="py-3 pr-3">
                              <p className="font-medium text-slate-900">Guide: {g.guideName}</p>
                              <p className="text-[11px] text-slate-500">
                                {g.tripDate} · {g.groupSize} pax · Meetup: {g.meetupLocation}
                              </p>
                              {g.status === 'Countered' && g.counterFeeBdt && (
                                <p className="text-[11px] text-amber-800 font-medium mt-0.5">
                                  Counter Offer: ৳{g.counterFeeBdt.toLocaleString('en-US')}/day
                                  {g.counterNote ? ` (${g.counterNote})` : ''}
                                </p>
                              )}
                            </td>
                            <td className="py-3 pr-3 text-right font-mono-tabular">
                              ৳{(g.counterFeeBdt ?? g.rateBdt).toLocaleString('en-US')}/day
                            </td>
                            <td className="py-3 text-right space-y-1">
                              <p
                                className={`font-medium ${
                                  g.status === 'Countered'
                                    ? 'text-amber-800'
                                    : g.status === 'Declined'
                                    ? 'text-red-700'
                                    : 'text-emerald-800'
                                }`}
                              >
                                {g.status}
                              </p>
                              <div className="flex items-center justify-end gap-2">
                                {g.status === 'Countered' && (
                                  <button
                                    type="button"
                                    onClick={() => onAcceptGuideCounter(g.id)}
                                    className="px-2 py-0.5 text-[11px] font-medium bg-emerald-800 text-white rounded cursor-pointer whitespace-nowrap"
                                  >
                                    Accept Counter
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setVoucherStamp(null);
                                    setVoucherStampError(null);
                                    setActiveVoucher({ kind: 'guide', item: g });
                                  }}
                                  className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-800 hover:underline cursor-pointer"
                                >
                                  <FileText className="w-3 h-3" aria-hidden="true" />
                                  <span>Voucher</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}

                        {tripQuotes.slice(0, 4).map((q) => (
                          <tr key={q.id} className="hover:bg-slate-50">
                            <td className="py-3 pr-3 font-mono-tabular font-semibold text-slate-900">
                              {q.id}
                            </td>
                            <td className="py-3 pr-3">
                              <p className="font-medium text-slate-900">
                                Quote: {q.destinations.join(' + ')}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {q.travelers} guests · {q.preferredMonth}
                              </p>
                            </td>
                            <td className="py-3 pr-3 text-right font-mono-tabular">
                              ৳{q.totalBdt.toLocaleString('en-US')}
                            </td>
                            <td className="py-3 text-right font-medium text-amber-800">
                              {q.status}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Shortlisted Permit Checklist */}
              <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Shortlisted Spots ({selectedDestinationsList.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => jumpToSection('destinations')}
                    className="text-xs text-emerald-800 font-medium hover:underline cursor-pointer"
                  >
                    Browse
                  </button>
                </div>

                {selectedDestinationsList.length === 0 ? (
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Add spots from Photo Highlights to view checkpoint rules and permit reminders
                    here.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {selectedDestinationsList.map((d) => (
                      <div key={d.id} className="py-3 flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">
                            {lang === 'bn' ? d.nameBn : d.name}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                            {d.permitRules[0]}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onInspectDestination(d)}
                          className="text-xs font-medium text-emerald-800 hover:underline shrink-0 cursor-pointer"
                        >
                          Permits
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 4. OFFICIAL ADVISORIES, EMERGENCY SOS & COMMUNITY Q&A */}
      <div id="safety">
        <SafetyAndCommunitySection
          lang={lang}
          weatherAlerts={weatherAlerts}
          communityPosts={communityPosts}
          onAddPost={onAddPost}
          onAddReply={onAddReply}
        />
      </div>

      {/* Transaction Voucher Modal */}
      {activeVoucher && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveVoucher(null)}
        >
          <div
            className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-200">
              <div>
                <p className="text-xs font-medium text-emerald-800">
                  BrhomonBD Digital Transaction Voucher
                </p>
                <h3 className="font-display text-xl font-semibold text-slate-900 mt-0.5 font-mono-tabular">
                  {activeVoucher.kind === 'stay'
                    ? activeVoucher.item.voucherCode
                    : activeVoucher.item.voucherCode || activeVoucher.item.id}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveVoucher(null)}
                aria-label="Close voucher"
                className="p-2 text-slate-500 hover:text-slate-900 rounded-lg border border-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeVoucher.kind === 'stay' ? (
              <div className="space-y-3 text-xs">
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <p className="font-semibold text-sm text-slate-900">
                    {activeVoucher.item.stayName}
                  </p>
                  <p className="text-slate-600">{activeVoucher.item.location}</p>
                  <div className="pt-2 border-t border-slate-200 grid grid-cols-2 gap-2">
                    <div>
                      <p className="text-slate-500">Booking Ref</p>
                      <p className="font-mono-tabular font-semibold text-slate-900">
                        {activeVoucher.item.id}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">MFS TXN ID</p>
                      <p className="font-mono-tabular font-semibold text-slate-900">
                        {activeVoucher.item.transactionId}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Check-in / Nights</p>
                      <p className="font-mono-tabular text-slate-900">
                        {activeVoucher.item.checkInDate} ({activeVoucher.item.nights}N)
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Payment Method</p>
                      <p className="text-slate-900">
                        {activeVoucher.item.paymentMethod} ({activeVoucher.item.walletMasked})
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Advance Paid</p>
                      <p className="font-mono-tabular font-semibold text-emerald-800">
                        ৳{activeVoucher.item.advancePaidBdt.toLocaleString('en-US')}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Balance on Arrival</p>
                      <p className="font-mono-tabular font-semibold text-slate-900">
                        ৳
                        {(
                          activeVoucher.item.totalBdt - activeVoucher.item.advancePaidBdt
                        ).toLocaleString('en-US')}
                      </p>
                    </div>
                  </div>
                </div>
                <p className="text-slate-500">
                  Audit State: <span className="font-medium">{activeVoucher.item.auditStatus}</span>{' '}
                  · Present this voucher at host check-in or Baghaihat checkpost.
                </p>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <p className="font-semibold text-sm text-slate-900">
                    Assigned Guide: {activeVoucher.item.guideName}
                  </p>
                  <p className="text-slate-600">{activeVoucher.item.district}</p>
                  <div className="pt-2 border-t border-slate-200 grid grid-cols-2 gap-2">
                    <div>
                      <p className="text-slate-500">Booking Ref</p>
                      <p className="font-mono-tabular font-semibold text-slate-900">
                        {activeVoucher.item.id}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Tour Date &amp; Group</p>
                      <p className="font-mono-tabular text-slate-900">
                        {activeVoucher.item.tripDate} · {activeVoucher.item.groupSize} pax
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Meetup Location</p>
                      <p className="font-medium text-slate-900">
                        {activeVoucher.item.meetupLocation}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Guide Phone</p>
                      <p className="font-mono-tabular text-emerald-800 font-semibold">
                        {activeVoucher.item.phone}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Agreed Daily Fee</p>
                      <p className="font-mono-tabular font-semibold text-slate-900">
                        ৳{activeVoucher.item.rateBdt.toLocaleString('en-US')} / day
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">Escrow Status</p>
                      <p className="font-medium text-emerald-800">{activeVoucher.item.status}</p>
                    </div>
                  </div>
                </div>
                <p className="text-slate-500">
                  Scope: {activeVoucher.item.packageType} · Escorted checkpost verification ready.
                </p>
              </div>
            )}

            {voucherStamp && (
              <div className="p-3 bg-emerald-50 border border-emerald-700 rounded-xl text-xs space-y-1">
                <p className="font-semibold text-emerald-950">
                  Backend Server Verification Stamp Issued
                </p>
                <p className="font-mono-tabular text-emerald-900">{voucherStamp.serverStamp}</p>
                <p className="text-[11px] text-emerald-800">
                  Signed at {voucherStamp.issuedAt.slice(0, 19).replace('T', ' ')} UTC
                </p>
              </div>
            )}

            {voucherStampError && (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                {voucherStampError}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const text =
                      activeVoucher.kind === 'stay'
                        ? `BRHOMONBD STAY VOUCHER\nVoucher: ${activeVoucher.item.voucherCode}\nRef: ${activeVoucher.item.id}\nProperty: ${activeVoucher.item.stayName}\nCheck-in: ${activeVoucher.item.checkInDate} (${activeVoucher.item.nights}N)\nMethod: ${activeVoucher.item.paymentMethod} (${activeVoucher.item.transactionId})\nPaid: BDT ${activeVoucher.item.advancePaidBdt}\nTotal: BDT ${activeVoucher.item.totalBdt}\nStatus: ${activeVoucher.item.status}${voucherStamp ? `\nServer Stamp: ${voucherStamp.serverStamp}` : ''}`
                        : `BRHOMONBD GUIDE VOUCHER\nVoucher: ${activeVoucher.item.voucherCode || activeVoucher.item.id}\nRef: ${activeVoucher.item.id}\nGuide: ${activeVoucher.item.guideName} (${activeVoucher.item.phone})\nMeetup: ${activeVoucher.item.meetupLocation}\nDate: ${activeVoucher.item.tripDate} (${activeVoucher.item.groupSize} travelers)\nRate: BDT ${activeVoucher.item.rateBdt}/day\nStatus: ${activeVoucher.item.status}${voucherStamp ? `\nServer Stamp: ${voucherStamp.serverStamp}` : ''}`;
                    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `BrhomonBD-Voucher-${activeVoucher.item.id}.txt`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Download</span>
                </button>
                {onSignVoucher && (
                  <button
                    type="button"
                    disabled={voucherStampLoading}
                    onClick={async () => {
                      setVoucherStampLoading(true);
                      setVoucherStampError(null);
                      try {
                        const signed = await onSignVoucher(
                          activeVoucher.kind,
                          activeVoucher.item
                        );
                        if (signed) {
                          setVoucherStamp(signed);
                        } else {
                          setVoucherStampError(
                            'Please sign in with a verified account to stamp this voucher via the backend API.'
                          );
                        }
                      } catch (err) {
                        setVoucherStampError(
                          err instanceof Error ? err.message : 'Unable to sign voucher right now.'
                        );
                      } finally {
                        setVoucherStampLoading(false);
                      }
                    }}
                    className="px-3 py-2 text-xs font-medium text-emerald-900 bg-emerald-50 border border-emerald-700 hover:bg-emerald-100 rounded-lg cursor-pointer disabled:opacity-60"
                  >
                    {voucherStampLoading ? 'Stamping...' : 'Stamp via Backend API'}
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActiveVoucher(null)}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
