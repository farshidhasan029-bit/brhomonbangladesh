import React, { useEffect, useState } from 'react';
import {
  Check,
  Leaf,
  Plus,
  ShieldAlert,
  X,
  Bus,
  Home,
  UserCheck,
  MapPin,
  Star,
  ShieldCheck,
} from 'lucide-react';
import { Destination } from '../data/destinations';
import {
  MULTI_MODAL_ROUTES,
  StayListing,
  TourGuide,
} from '../data/bangladeshPlatformData';
import { Lang, TRANSLATIONS } from '../i18n/translations';
import { ResilientImage } from './ResilientImage';

interface DestinationModalProps {
  lang: Lang;
  destination: Destination | null;
  isAdded: boolean;
  stays?: StayListing[];
  guides?: TourGuide[];
  onClose: () => void;
  onToggleTrip: (id: string) => void;
  onBookNow: (id: string, tab?: 'transit' | 'stays' | 'guides') => void;
}

export function DestinationModal({
  lang,
  destination,
  isAdded,
  stays = [],
  guides = [],
  onClose,
  onToggleTrip,
  onBookNow,
}: DestinationModalProps) {
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'transit' | 'stays' | 'guides'>(
    'overview'
  );

  useEffect(() => {
    if (!destination) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [destination, onClose]);

  if (!destination) return null;

  const t = TRANSLATIONS[lang].discovery;
  const displayName = lang === 'bn' ? destination.nameBn : destination.name;
  const displayDistrict = lang === 'bn' ? destination.districtBn : destination.district;
  const displayUpazila = lang === 'bn' ? destination.upazilaBn : destination.upazila;
  const displaySummary = lang === 'bn' ? destination.summaryBn : destination.summary;

  // Filter transit, stays, and guides specific to this destination
  const matchedRoute =
    MULTI_MODAL_ROUTES.find((r) => r.destinationId === destination.id) ||
    MULTI_MODAL_ROUTES[0];

  const destinationStays = stays.filter(
    (s) =>
      s.destinationId === destination.id ||
      s.locationLabel.toLowerCase().includes(destination.district.toLowerCase())
  );

  const destinationGuides = guides.filter(
    (g) =>
      g.destinationId === destination.id ||
      g.district.toLowerCase().includes(destination.district.toLowerCase())
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-destination-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white border border-slate-200 rounded-2xl shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-slate-500 truncate">
              {destination.division} · {displayDistrict} · {displayUpazila} ·{' '}
              <span className="font-sans">{destination.coordinates}</span>
            </p>
            <h3
              id="modal-destination-title"
              className="font-display text-xl sm:text-2xl font-semibold text-slate-900 truncate"
            >
              {displayName}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close expedition details"
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-tab Navigation for Destination-specific items */}
        <div className="px-6 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center gap-2 overflow-x-auto shrink-0">
          <button
            type="button"
            onClick={() => setActiveSubTab('overview')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeSubTab === 'overview'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
            }`}
          >
            {lang === 'bn' ? 'সারাংশ ও নির্দেশিকা' : 'Overview & Itinerary'}
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('transit')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === 'transit'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
            }`}
          >
            <Bus className="w-3.5 h-3.5" />
            <span>
              {lang === 'bn' ? 'মাল্টি-মোডাল ট্রানজিট' : 'Multimodal Transit'} ({matchedRoute?.legs.length ?? 0})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('stays')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === 'stays'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>
              {lang === 'bn' ? 'রিসোর্ট ও হাউসবোট' : 'Stays & Houseboats'} ({destinationStays.length})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('guides')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === 'guides'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>
              {lang === 'bn' ? 'ভেরিফাইড গাইড' : 'Verified Guides'} ({destinationGuides.length})
            </span>
          </button>
        </div>

        <div className="p-6 space-y-8 overflow-y-auto">
          {activeSubTab === 'overview' && (
            <>
              {/* Hero Media + Key Specs */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
                <div className="md:col-span-7">
                  <ResilientImage
                    src={destination.image}
                    alt={destination.imageAlt}
                    caption={displayName}
                    subtitle={destination.kicker}
                    className="w-full aspect-[4/3] rounded-xl"
                  />
                </div>

                <div className="md:col-span-5 flex flex-col justify-between bg-slate-50 border border-slate-200 rounded-xl p-5">
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-slate-500">Expedition Rate</p>
                      <p className="font-sans text-2xl font-semibold text-slate-900 mt-0.5">
                        ৳{destination.priceBdt.toLocaleString('en-US')}{' '}
                        <span className="text-sm font-normal text-slate-500">/ guest</span>
                      </p>
                    </div>

                    <dl className="divide-y divide-slate-200 text-sm">
                      <div className="py-2.5 flex justify-between gap-4">
                        <dt className="text-slate-500">Duration</dt>
                        <dd className="font-sans font-medium text-slate-900">
                          {destination.durationDays}D / {destination.durationNights}N
                        </dd>
                      </div>
                      <div className="py-2.5 flex justify-between gap-4">
                        <dt className="text-slate-500">{t.crowdLabel}</dt>
                        <dd className="font-medium text-slate-900">{destination.crowdMeter}</dd>
                      </div>
                      <div className="py-2.5 flex justify-between gap-4">
                        <dt className="text-slate-500">Max Group</dt>
                        <dd className="font-sans font-medium text-slate-900">
                          {destination.maxGroupSize} guests
                        </dd>
                      </div>
                      <div className="py-2.5 flex justify-between gap-4">
                        <dt className="text-slate-500">Transit</dt>
                        <dd className="font-medium text-slate-900 text-right">
                          {destination.transitFromDhaka}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-200 flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() => onBookNow(destination.id, 'transit')}
                      className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 shadow-xs"
                    >
                      Book This Expedition (All-in-One)
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleTrip(destination.id)}
                      className={`w-full py-2.5 px-4 text-sm font-medium rounded-lg border transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                        isAdded
                          ? 'bg-emerald-50 border-emerald-700 text-emerald-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-4 h-4" aria-hidden="true" />
                          <span>Added to Custom Trip</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4" aria-hidden="true" />
                          <span>Add to Custom Trip</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Live Condition, Permits & Leave No Trace */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-5 space-y-3">
                  <div className="flex items-center gap-2 text-amber-900">
                    <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <h4 className="font-display text-base font-semibold">{t.permitsTitle}</h4>
                  </div>
                  <ul className="space-y-2 text-xs sm:text-sm text-amber-950/90 leading-relaxed">
                    {destination.permitRules.map((rule) => (
                      <li key={rule} className="flex items-start gap-2">
                        <span className="font-sans text-amber-800 shrink-0">•</span>
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-5 space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-emerald-900">{t.conditionLabel}</p>
                    <p className="text-sm text-slate-800 mt-1 leading-relaxed">
                      {destination.liveCondition}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-emerald-200/80">
                    <p className="text-xs font-semibold text-emerald-900 flex items-center gap-1.5">
                      <Leaf className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.lntLabel}</span>
                    </p>
                    <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-relaxed">
                      {destination.leaveNoTrace}
                    </p>
                  </div>
                </div>
              </div>

              {/* Overview & Highlights */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-2">
                <div className="md:col-span-7 space-y-6">
                  <div>
                    <h4 className="font-display text-lg font-semibold text-slate-900 mb-2">
                      Expedition Brief
                    </h4>
                    <p className="text-sm sm:text-base leading-relaxed text-slate-600">
                      {displaySummary}
                    </p>
                  </div>

                  <div>
                    <h4 className="font-display text-lg font-semibold text-slate-900 mb-3">
                      Day-by-Day Route
                    </h4>
                    <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-slate-50/60">
                      {destination.itinerary.map((step) => (
                        <div key={step.day} className="p-4">
                          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                            <h5 className="font-semibold text-slate-900 text-sm">
                              <span className="font-sans text-emerald-800 mr-2 font-bold">
                                Day 0{step.day}
                              </span>
                              {step.title}
                            </h5>
                            <span className="text-xs text-slate-500">{step.stay}</span>
                          </div>
                          <p className="text-sm text-slate-600 leading-relaxed">{step.summary}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="md:col-span-5 space-y-6">
                  <div>
                    <h4 className="font-display text-lg font-semibold text-slate-900 mb-3">
                      What Is Included
                    </h4>
                    <ul className="space-y-2.5 text-sm text-slate-700">
                      {destination.included.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <Check
                            className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-display text-lg font-semibold text-slate-900 mb-3">
                      Seasonal Travel Windows
                    </h4>
                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                          <tr>
                            <th className="py-2.5 px-3 font-medium">Season</th>
                            <th className="py-2.5 px-3 font-medium">Months</th>
                            <th className="py-2.5 px-3 font-medium">Temp</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-slate-700">
                          {destination.seasons.map((row) => (
                            <tr key={row.season}>
                              <td className="py-2.5 px-3 font-medium text-slate-900">
                                {row.season}
                                <span className="block text-[11px] font-normal text-slate-500">
                                  {row.status}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 font-sans">{row.months}</td>
                              <td className="py-2.5 px-3 font-sans">{row.climate}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeSubTab === 'transit' && (
            <div className="space-y-6">
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center justify-between">
                <div>
                  <h4 className="font-display text-base font-semibold text-emerald-950">
                    {lang === 'bn' ? `${displayName} ট্রানজিট রুট` : `Multimodal Transit to ${displayName}`}
                  </h4>
                  <p className="text-xs text-emerald-800 mt-0.5">
                    Total Estimated Travel: <span className="font-semibold">{matchedRoute.totalDuration}</span> · Est. One-Way Cost: <span className="font-semibold">৳{matchedRoute.estimatedOneWayBdt}</span>
                  </p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-800 text-white">
                  Hub: {matchedRoute.originHub}
                </span>
              </div>

              <div className="space-y-3">
                {matchedRoute.legs.map((leg) => (
                  <div key={leg.step} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-emerald-800 text-white text-xs font-bold flex items-center justify-center">
                          {leg.step}
                        </span>
                        <span className="font-semibold text-sm text-slate-900">{leg.mode}</span>
                        <span className="text-xs px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-medium">
                          {leg.operators}
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-slate-800">৳{leg.fairFareBdt}</span>
                    </div>
                    <p className="text-xs text-slate-600">
                      From <span className="font-medium text-slate-800">{leg.from}</span> to <span className="font-medium text-slate-800">{leg.to}</span> · <span className="text-emerald-800 font-medium">{leg.duration}</span>
                    </p>
                    <p className="text-xs text-slate-500 italic bg-white p-2 rounded border border-slate-200/60">
                      {leg.notes}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSubTab === 'stays' && (
            <div className="space-y-6">
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                <h4 className="font-display text-base font-semibold text-emerald-950">
                  {lang === 'bn' ? `${displayName} এর জন্য রিসোর্ট ও হাউসবোট` : `Eco-Stays & Houseboats in ${displayName}`}
                </h4>
                <p className="text-xs text-emerald-800 mt-0.5">
                  {destinationStays.length > 0
                    ? `Showing ${destinationStays.length} verified stays & houseboats matching this destination.`
                    : 'No specific stays listed yet, showing regional hill & haor stays.'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(destinationStays.length > 0 ? destinationStays : stays).map((stay) => (
                  <div key={stay.id} className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs space-y-3 flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100 text-emerald-900">
                          {stay.category}
                        </span>
                        <span className="text-xs font-semibold text-slate-900">
                          ৳{stay.pricePerNightBdt.toLocaleString('en-US')} / night
                        </span>
                      </div>
                      <h5 className="font-display font-bold text-sm text-slate-900">{stay.name}</h5>
                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{stay.locationLabel}</span>
                      </p>
                      <p className="text-xs text-emerald-800 bg-emerald-50 p-2 rounded">
                        🍽️ {stay.mealHighlight}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] text-slate-500">Host: {stay.hostName}</span>
                      <button
                        type="button"
                        onClick={() => {
                          onBookNow(destination.id, 'stays');
                        }}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors cursor-pointer"
                      >
                        Book Stay
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSubTab === 'guides' && (
            <div className="space-y-6">
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                <h4 className="font-display text-base font-semibold text-emerald-950">
                  {lang === 'bn' ? `${displayName} এর জন্য ভেরিফাইড গাইড` : `Verified Tour Guides & Local Escorts in ${displayName}`}
                </h4>
                <p className="text-xs text-emerald-800 mt-0.5">
                  {destinationGuides.length > 0
                    ? `Showing ${destinationGuides.length} verified guides licensed for this region.`
                    : 'Showing available regional guides and 4x4 coordinators.'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(destinationGuides.length > 0 ? destinationGuides : guides).map((guide) => (
                  <div key={guide.id} className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs space-y-3 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <h5 className="font-display font-bold text-sm text-slate-900">{guide.name}</h5>
                          {guide.nidVerified && (
                            <span title="NID Verified">
                              <ShieldCheck className="w-4 h-4 text-emerald-700" />
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                          ৳{guide.dailyRateBdt.toLocaleString('en-US')}/day
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{guide.district}</span>
                      </p>
                      <p className="text-xs text-slate-700 bg-slate-50 p-2 rounded">
                        🎯 {guide.specialty}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-1 text-xs text-amber-600 font-semibold">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        <span>{guide.rating} ({guide.tripsCompleted} trips)</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onBookNow(destination.id);
                        }}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors cursor-pointer"
                      >
                        Request Guide
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
