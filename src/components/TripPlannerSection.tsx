import { useMemo, useState } from 'react';
import { AlertCircle, Check, CheckCircle2, Download, Minus, Plus } from 'lucide-react';
import { DESTINATIONS } from '../data/destinations';
import { TripQuoteRequest } from '../data/bangladeshPlatformData';

export type ComfortTier = 'eco' | 'boutique' | 'charter';
export type DepartureHub = 'Dhaka' | 'Chattogram' | 'Sylhet';

interface TripPlannerSectionProps {
  selectedIds: string[];
  onToggleDestination: (id: string) => void;
  onResetSelection: () => void;
  onSubmitQuote?: (quote: TripQuoteRequest) => void;
}

const COMFORT_TIERS: Record<
  ComfortTier,
  { label: string; summary: string; multiplier: number }
> = {
  eco: {
    label: 'Backpacker Eco-Stay',
    summary: 'AC express coach/rail, vetted timber lodges & shared boat',
    multiplier: 1,
  },
  boutique: {
    label: 'Boutique Heritage',
    summary: 'First-class AC rail/flight option, private eco-resort rooms',
    multiplier: 1.38,
  },
  charter: {
    label: 'Private Charter',
    summary: 'Dedicated 4x4/vessel charter, custom pace & private docent',
    multiplier: 1.85,
  },
};

const DEPARTURE_MONTHS = [
  'December 2026',
  'January 2027',
  'February 2027',
  'March 2027',
  'June 2027 (Monsoon)',
  'October 2027',
];

export function TripPlannerSection({
  selectedIds,
  onToggleDestination,
  onResetSelection,
  onSubmitQuote,
}: TripPlannerSectionProps) {
  const [travelers, setTravelers] = useState(4);
  const [comfortTier, setComfortTier] = useState<ComfortTier>('boutique');
  const [departureHub, setDepartureHub] = useState<DepartureHub>('Dhaka');
  const [preferredMonth, setPreferredMonth] = useState(DEPARTURE_MONTHS[0]);

  // Lead Capture Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const selectedDestinations = useMemo(
    () => DESTINATIONS.filter((d) => selectedIds.includes(d.id)),
    [selectedIds]
  );

  const estimate = useMemo(() => {
    const tierMultiplier = COMFORT_TIERS[comfortTier].multiplier;
    const basePerGuest = selectedDestinations.reduce(
      (sum, d) => sum + Math.round(d.priceBdt * tierMultiplier),
      0
    );
    const totalDays = selectedDestinations.reduce((sum, d) => sum + d.durationDays, 0);
    // Multi-region combo saves 8% on shared inter-hub transfers
    const multiRegionDiscount =
      selectedDestinations.length >= 2 ? Math.round(basePerGuest * travelers * 0.08) : 0;
    const subtotalBdt = basePerGuest * travelers;
    const totalBdt = Math.max(0, subtotalBdt - multiRegionDiscount);
    const totalUsd = Math.round(totalBdt / 120);

    return {
      basePerGuest,
      totalDays,
      multiRegionDiscount,
      subtotalBdt,
      totalBdt,
      totalUsd,
    };
  }, [selectedDestinations, comfortTier, travelers]);

  const validateAndSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (selectedDestinations.length === 0) {
      nextErrors.destinations = 'Select at least one destination above to generate an itinerary.';
    }
    if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address (e.g. name@domain.com).';
    }
    const cleanPhone = phone.replace(/[\s\-()]/g, '');
    if (cleanPhone.length < 8 || !/^\+?\d{8,15}$/.test(cleanPhone)) {
      nextErrors.phone = 'Enter a valid Bangladesh (+880) or international phone number.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const bookingCode = `BRH-${Math.floor(100000 + Math.random() * 900000)}`;
    setSubmittedRef(bookingCode);
    onSubmitQuote?.({
      id: bookingCode,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      departureHub,
      preferredMonth,
      travelers,
      comfortTier: COMFORT_TIERS[comfortTier].label,
      destinations: selectedDestinations.map((d) => d.name),
      totalBdt: estimate.totalBdt,
      notes: notes.trim(),
      status: 'Pending Dispatch',
      createdAt: 'Just now',
    });
  };

  const handleDownloadItinerary = () => {
    const lines = [
      'BHROMONBANGLADESH — CUSTOM BANGLADESH EXPEDITION SUMMARY',
      '==================================================',
      `Departure Hub: ${departureHub}`,
      `Preferred Window: ${preferredMonth}`,
      `Travelers: ${travelers} Guests`,
      `Comfort Tier: ${COMFORT_TIERS[comfortTier].label}`,
      `Total Estimated Days: ${estimate.totalDays} Days`,
      '',
      'SELECTED DESTINATIONS:',
      ...selectedDestinations.map(
        (d, idx) =>
          `${idx + 1}. ${d.name} (${d.district}) — ${d.durationDays}D/${d.durationNights}N — Base ৳${d.priceBdt.toLocaleString('en-US')}`
      ),
      '',
      `Estimated Total: ৳${estimate.totalBdt.toLocaleString('en-US')} (~$${estimate.totalUsd.toLocaleString('en-US')} USD)`,
      estimate.multiRegionDiscount > 0
        ? `Includes 8% Multi-Region Transfer Savings: -৳${estimate.multiRegionDiscount.toLocaleString('en-US')}`
        : '',
      '',
      'Contact: hello@bhromonbangladesh.com · House 14, Road 11, Banani, Dhaka 1213',
    ].filter(Boolean);

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'BhromonBangladesh-Custom-Itinerary.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section id="planner" className="py-16 md:py-24 border-t border-slate-200 bg-white">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-emerald-800 mb-2">
              Custom Route Builder · Instant BDT &amp; USD Estimate
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
              Compose your Bangladesh expedition and request a locked quote
            </h2>
          </div>
          {selectedDestinations.length > 0 && (
            <button
              type="button"
              onClick={handleDownloadItinerary}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Export Summary (.txt)</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Configurator */}
          <div className="lg:col-span-7 space-y-6">
            {/* Step 1: Destination Selection */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6">
              <div className="flex items-center justify-between gap-4 mb-4">
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  01. Select Regions &amp; Expeditions
                </h3>
                {selectedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={onResetSelection}
                    className="text-xs font-medium text-slate-600 hover:text-slate-900 underline underline-offset-4 cursor-pointer"
                  >
                    Clear Selection
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DESTINATIONS.map((dest) => {
                  const isSelected = selectedIds.includes(dest.id);
                  return (
                    <button
                      key={dest.id}
                      type="button"
                      onClick={() => {
                        setSubmittedRef(null);
                        onToggleDestination(dest.id);
                      }}
                      className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                        isSelected
                          ? 'bg-emerald-50 border-emerald-700'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-medium text-sm text-slate-900 truncate">
                            {dest.name}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5 font-mono-tabular">
                            {dest.durationDays}D/{dest.durationNights}N · ৳
                            {dest.priceBdt.toLocaleString('en-US')}
                          </p>
                        </div>
                        <span
                          className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
                            isSelected
                              ? 'bg-emerald-800 border-emerald-800 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                          aria-hidden="true"
                        >
                          {isSelected && <Check className="w-3.5 h-3.5" />}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
              {errors.destinations && (
                <p className="mt-3 text-xs text-red-700 flex items-center gap-1.5" role="alert">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{errors.destinations}</span>
                </p>
              )}
            </div>

            {/* Step 2: Logistics & Comfort Tier */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-6">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                02. Group Size, Departure Hub &amp; Comfort Tier
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-2">
                    Travelers
                  </label>
                  <div className="flex items-center justify-between bg-white border border-slate-200 rounded-lg px-2 py-1.5">
                    <button
                      type="button"
                      onClick={() => setTravelers((n) => Math.max(1, n - 1))}
                      aria-label="Decrease travelers"
                      className="w-8 h-8 flex items-center justify-center text-slate-700 hover:bg-slate-100 rounded-md cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="font-mono-tabular text-sm font-semibold text-slate-900">
                      {travelers} {travelers === 1 ? 'Guest' : 'Guests'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setTravelers((n) => Math.min(16, n + 1))}
                      aria-label="Increase travelers"
                      className="w-8 h-8 flex items-center justify-center text-slate-700 hover:bg-slate-100 rounded-md cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="departure-hub"
                    className="block text-xs font-medium text-slate-600 mb-2"
                  >
                    Departure Hub
                  </label>
                  <select
                    id="departure-hub"
                    value={departureHub}
                    onChange={(e) => setDepartureHub(e.target.value as DepartureHub)}
                    className="w-full h-[46px] px-3 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  >
                    <option value="Dhaka">Dhaka (Banani / Kamalapur)</option>
                    <option value="Chattogram">Chattogram City</option>
                    <option value="Sylhet">Sylhet Station / Airport</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="preferred-month"
                    className="block text-xs font-medium text-slate-600 mb-2"
                  >
                    Target Window
                  </label>
                  <select
                    id="preferred-month"
                    value={preferredMonth}
                    onChange={(e) => setPreferredMonth(e.target.value)}
                    className="w-full h-[46px] px-3 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  >
                    {DEPARTURE_MONTHS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-slate-600 mb-2">
                  Accommodation &amp; Transport Tier
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(Object.keys(COMFORT_TIERS) as ComfortTier[]).map((tierKey) => {
                    const tier = COMFORT_TIERS[tierKey];
                    const active = comfortTier === tierKey;
                    return (
                      <button
                        key={tierKey}
                        type="button"
                        onClick={() => setComfortTier(tierKey)}
                        className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                          active
                            ? 'bg-emerald-50 border-emerald-700'
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <p className="text-sm font-semibold text-slate-900">{tier.label}</p>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">{tier.summary}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Live Itemized Quote + Validated Booking Request */}
          <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-6">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                03. Estimated Expedition Breakdown
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Includes regional permits, guided excursions, and vetted stays.
              </p>
            </div>

            {selectedDestinations.length === 0 ? (
              <div className="p-6 bg-white border border-slate-200 rounded-xl text-center">
                <p className="text-sm font-medium text-slate-800">No destinations selected yet</p>
                <p className="text-xs text-slate-500 mt-1">
                  Pick one or more expeditions on the left to calculate group pricing.
                </p>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                <dl className="space-y-2 text-sm">
                  {selectedDestinations.map((dest) => (
                    <div key={dest.id} className="flex justify-between gap-3 text-slate-700">
                      <dt className="truncate">
                        {dest.name} ({dest.durationDays}D)
                      </dt>
                      <dd className="font-mono-tabular shrink-0 text-slate-900">
                        ৳
                        {Math.round(
                          dest.priceBdt * COMFORT_TIERS[comfortTier].multiplier * travelers
                        ).toLocaleString('en-US')}
                      </dd>
                    </div>
                  ))}
                  {estimate.multiRegionDiscount > 0 && (
                    <div className="flex justify-between gap-3 text-emerald-800 text-xs pt-2 border-t border-slate-100">
                      <dt>Multi-region corridor savings (8%)</dt>
                      <dd className="font-mono-tabular">
                        -৳{estimate.multiRegionDiscount.toLocaleString('en-US')}
                      </dd>
                    </div>
                  )}
                </dl>

                <div className="pt-3 border-t border-slate-200 flex items-baseline justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-500">
                      Total for {travelers} {travelers === 1 ? 'guest' : 'guests'} ·{' '}
                      <span className="font-mono-tabular">{estimate.totalDays} days</span>
                    </p>
                    <p className="font-mono-tabular text-2xl font-semibold text-slate-900 mt-0.5">
                      ৳{estimate.totalBdt.toLocaleString('en-US')}
                    </p>
                  </div>
                  <p className="font-mono-tabular text-xs text-slate-500">
                    ≈ ${estimate.totalUsd.toLocaleString('en-US')} USD
                  </p>
                </div>
              </div>
            )}

            {submittedRef ? (
              <div
                className="p-5 bg-emerald-50 border border-emerald-700 rounded-xl space-y-3"
                role="status"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="w-5 h-5 text-emerald-800 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Expedition Request Logged ·{' '}
                      <span className="font-mono-tabular">{submittedRef}</span>
                    </p>
                    <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                      Thank you, {fullName}. Our Dhaka dispatch lead will send a confirmed rail,
                      boat, and cottage schedule to <strong>{email}</strong> within 4 business
                      hours.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleDownloadItinerary}
                    className="px-3.5 py-2 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    Download Summary
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubmittedRef(null)}
                    className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    Edit Request
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={validateAndSubmit} noValidate className="space-y-4">
                <div>
                  <label htmlFor="lead-name" className="block text-xs font-medium text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    id="lead-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Farhana Rahman"
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-red-700 flex items-center gap-1" role="alert">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.fullName}</span>
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="lead-email"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Email Address
                    </label>
                    <input
                      id="lead-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-red-700 flex items-center gap-1" role="alert">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.email}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="lead-phone"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Phone / WhatsApp
                    </label>
                    <input
                      id="lead-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+880 1711-000000"
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-red-700 flex items-center gap-1" role="alert">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.phone}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="lead-notes" className="block text-xs font-medium text-slate-700 mb-1">
                    Dietary, Photography, or Mobility Notes (Optional)
                  </label>
                  <textarea
                    id="lead-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Preferred train class, halal/vegetarian preferences, or foreign passport permit request..."
                    className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-4 text-sm font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
                >
                  Request Confirmed Itinerary Quote
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
