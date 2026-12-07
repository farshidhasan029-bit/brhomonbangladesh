import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ExternalLink, TrainFront } from 'lucide-react';
import { MULTI_MODAL_ROUTES, OFFICIAL_TRANSIT_LINKS } from '../data/bangladeshPlatformData';
import { Lang, TRANSLATIONS } from '../i18n/translations';

interface MultiModalTransitProps {
  lang: Lang;
  onSaveOfflineRoute: (routeSummary: string) => void;
  selectedDestinationId?: string;
  onSelectDestinationId?: (id: string) => void;
  onNavigateToTab?: (tab: 'stays' | 'guides' | 'quote') => void;
}

export function MultiModalTransit({
  lang,
  onSaveOfflineRoute,
  selectedDestinationId,
  onSelectDestinationId,
  onNavigateToTab,
}: MultiModalTransitProps) {
  const t = TRANSLATIONS[lang].transit;
  const initialId =
    selectedDestinationId && MULTI_MODAL_ROUTES.some((r) => r.destinationId === selectedDestinationId)
      ? selectedDestinationId
      : MULTI_MODAL_ROUTES[0].destinationId;
  const [selectedDestId, setSelectedDestId] = useState(initialId);
  const [originHub, setOriginHub] = useState<'Dhaka' | 'Chattogram' | 'Sylhet'>('Dhaka');
  const [savedNotice, setSavedNotice] = useState(false);

  // Sync when parent updates selectedDestinationId
  useEffect(() => {
    if (selectedDestinationId && MULTI_MODAL_ROUTES.some((r) => r.destinationId === selectedDestinationId)) {
      setSelectedDestId(selectedDestinationId);
    }
  }, [selectedDestinationId]);

  const activeRoute = useMemo(
    () =>
      MULTI_MODAL_ROUTES.find((r) => r.destinationId === selectedDestId) ??
      MULTI_MODAL_ROUTES[0],
    [selectedDestId]
  );

  const handleSaveRoute = () => {
    const legLines = activeRoute.legs
      .map((l) => `Step ${l.step}: ${l.mode} (${l.from} -> ${l.to}) [${l.fairFareBdt}]`)
      .join(' | ');
    onSaveOfflineRoute(`${activeRoute.destinationName} (${originHub}): ${legLines}`);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <section id="transit" className="py-16 md:py-20 border-t border-slate-200 bg-slate-50">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
              {t.title}
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-md">{t.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Route Selector & Official Links */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <div>
                <label
                  htmlFor="transit-origin"
                  className="block text-xs font-medium text-slate-600 mb-1.5"
                >
                  {t.originLabel}
                </label>
                <select
                  id="transit-origin"
                  value={originHub}
                  onChange={(e) =>
                    setOriginHub(e.target.value as 'Dhaka' | 'Chattogram' | 'Sylhet')
                  }
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                >
                  <option value="Dhaka">Dhaka (Kamalapur / Fakirapool / Sadarghat)</option>
                  <option value="Chattogram">Chattogram (BRTC / New Market)</option>
                  <option value="Sylhet">Sylhet (Kadamtali / Railway Station)</option>
                </select>
              </div>

              <div>
                <span className="block text-xs font-medium text-slate-600 mb-2">
                  {t.destLabel}
                </span>
                <div className="space-y-2">
                  {MULTI_MODAL_ROUTES.map((route) => {
                    const active = route.destinationId === activeRoute.destinationId;
                    return (
                      <button
                        key={route.destinationId}
                        type="button"
                        onClick={() => {
                          setSelectedDestId(route.destinationId);
                          onSelectDestinationId?.(route.destinationId);
                        }}
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-sm transition-colors cursor-pointer ${
                          active
                            ? 'bg-emerald-50 border-emerald-700 font-semibold text-slate-900'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate">{route.destinationName}</span>
                          <span className="font-mono-tabular text-xs text-slate-500 shrink-0">
                            {route.legs.length} legs
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Official Transit Portals */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
              <p className="text-xs font-semibold text-slate-900">{t.officialLinks}</p>
              <div className="divide-y divide-slate-100">
                {OFFICIAL_TRANSIT_LINKS.map((link) => (
                  <a
                    key={link.name}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 flex items-start justify-between gap-3 group"
                  >
                    <div>
                      <p className="text-xs font-semibold text-emerald-800 group-hover:underline">
                        {link.name}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{link.note}</p>
                    </div>
                    <ExternalLink
                      className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-800 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Multi-Leg Route Breakdown Table / Cards */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
              <div>
                <p className="text-xs text-slate-500">
                  {originHub} → {activeRoute.destinationName}
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-semibold text-slate-900 mt-0.5">
                  {activeRoute.legs.length}-Leg Multi-Modal Breakdown
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <div className="text-left sm:text-right">
                  <p className="text-[11px] text-slate-500">Total Transit · Standard One-Way</p>
                  <p className="font-mono-tabular text-sm font-semibold text-slate-900">
                    {activeRoute.totalDuration} · {activeRoute.estimatedOneWayBdt}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSaveRoute}
                  className="px-3.5 py-2 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {savedNotice ? 'Saved Offline' : 'Save Route Offline'}
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {activeRoute.legs.map((leg) => (
                <div
                  key={leg.step}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono-tabular font-semibold text-emerald-800">
                        Leg 0{leg.step}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-slate-900 inline-flex items-center gap-1.5">
                        <TrainFront className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                        {leg.mode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{leg.duration}</span>
                    </div>

                    <p className="text-sm font-medium text-slate-900 flex flex-wrap items-center gap-1.5">
                      <span>{leg.step === 1 ? originHub : leg.from}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                      <span>{leg.to}</span>
                    </p>

                    <p className="text-xs text-slate-600">{leg.operators}</p>
                    <p className="text-xs text-slate-500">{leg.notes}</p>
                  </div>

                  <div className="md:text-right shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-200">
                    <p className="text-[11px] text-slate-500">Standard Fair Fare</p>
                    <p className="font-mono-tabular text-sm font-semibold text-emerald-900 mt-0.5">
                      {leg.fairFareBdt}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {onNavigateToTab && (
              <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                <div>
                  <p className="font-semibold text-slate-900 text-sm">
                    Next in your Booking Journey for {activeRoute.destinationName}:
                  </p>
                  <p className="text-slate-500 mt-0.5">
                    Reserve an authentic eco-cottage or coordinate your local 4x4 Jeep / boat guide.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigateToTab('stays')}
                    className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-semibold rounded-xl transition-colors cursor-pointer"
                  >
                    3. Book Stays &amp; Houseboats →
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateToTab('guides')}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl transition-colors cursor-pointer"
                  >
                    4. Choose Guide &amp; 4x4 →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
