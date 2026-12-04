import { useEffect } from 'react';
import { Check, Leaf, Plus, ShieldAlert, X } from 'lucide-react';
import { Destination } from '../data/destinations';
import { Lang, TRANSLATIONS } from '../i18n/translations';
import { ResilientImage } from './ResilientImage';

interface DestinationModalProps {
  lang: Lang;
  destination: Destination | null;
  isAdded: boolean;
  onClose: () => void;
  onToggleTrip: (id: string) => void;
  onBookNow: (id: string) => void;
}

export function DestinationModal({
  lang,
  destination,
  isAdded,
  onClose,
  onToggleTrip,
  onBookNow,
}: DestinationModalProps) {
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-destination-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white border border-slate-200 rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-md border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-slate-500 truncate">
              {destination.division} · {displayDistrict} · {displayUpazila} ·{' '}
              <span className="font-mono-tabular">{destination.coordinates}</span>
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

        <div className="p-6 space-y-8">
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
                  <p className="font-mono-tabular text-2xl font-semibold text-slate-900 mt-0.5">
                    ৳{destination.priceBdt.toLocaleString('en-US')}{' '}
                    <span className="text-sm font-normal text-slate-500">/ guest</span>
                  </p>
                </div>

                <dl className="divide-y divide-slate-200 text-sm">
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-slate-500">Duration</dt>
                    <dd className="font-mono-tabular font-medium text-slate-900">
                      {destination.durationDays}D / {destination.durationNights}N
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-slate-500">{t.crowdLabel}</dt>
                    <dd className="font-medium text-slate-900">{destination.crowdMeter}</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-slate-500">Max Group</dt>
                    <dd className="font-mono-tabular font-medium text-slate-900">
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
                  onClick={() => onBookNow(destination.id)}
                  className="w-full py-2.5 px-4 text-sm font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
                >
                  Book This Expedition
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
                    <span className="font-mono-tabular text-amber-800 shrink-0">•</span>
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
                          <span className="font-mono-tabular text-emerald-800 mr-2">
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
                          <td className="py-2.5 px-3 font-mono-tabular">{row.months}</td>
                          <td className="py-2.5 px-3 font-mono-tabular">{row.climate}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
