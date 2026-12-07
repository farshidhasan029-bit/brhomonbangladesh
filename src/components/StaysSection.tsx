import { useMemo, useState } from 'react';
import { Check, CheckCircle2, Flame, ShieldCheck, Utensils, X, Zap } from 'lucide-react';
import { StayListing } from '../data/bangladeshPlatformData';
import { Lang, TRANSLATIONS } from '../i18n/translations';

export interface SavedStayBooking {
  id: string;
  stayName: string;
  location: string;
  checkInDate: string;
  nights: number;
  includeMeals: boolean;
  paymentMethod: string;
  advancePaidBdt: number;
  totalBdt: number;
  transactionId: string;
  walletMasked: string;
  voucherCode: string;
  auditStatus: 'Pending Audit' | 'Verified TXN' | 'Flagged';
  status: 'Confirmed' | 'Checked-In' | 'Cancelled';
}

interface StaysSectionProps {
  lang: Lang;
  stays: StayListing[];
  onConfirmBooking: (booking: SavedStayBooking) => void;
  selectedDestinationId?: string | null;
  onNavigateToTab?: (tab: 'transit' | 'guides' | 'quote') => void;
}

type StayCategoryFilter =
  | 'All'
  | 'Resort & Hotel'
  | 'Eco-Cottage'
  | 'Indigenous Homestay'
  | 'Houseboat';

export function StaysSection({
  lang,
  stays,
  onConfirmBooking,
  selectedDestinationId,
  onNavigateToTab,
}: StaysSectionProps) {
  const t = TRANSLATIONS[lang].stays;

  const [category, setCategory] = useState<StayCategoryFilter>('All');
  const [filterBySelectedDest, setFilterBySelectedDest] = useState(Boolean(selectedDestinationId));
  const [reqGenerator, setReqGenerator] = useState(false);
  const [reqHotWater, setReqHotWater] = useState(false);
  const [reqFamily, setReqFamily] = useState(false);
  const [reqMeals, setReqMeals] = useState(false);

  const [bookingStay, setBookingStay] = useState<StayListing | null>(null);
  const [nights, setNights] = useState(2);
  const [checkInDate, setCheckInDate] = useState('2026-12-18');
  const [includeMeals, setIncludeMeals] = useState(true);
  const [payMethod, setPayMethod] = useState<'bKash' | 'Nagad' | 'Rocket' | 'SSLCommerz' | 'AamarPay'>('bKash');
  const [payFull, setPayFull] = useState(false);
  const [mfsWallet, setMfsWallet] = useState('');
  const [confirmedReceipt, setConfirmedReceipt] = useState<SavedStayBooking | null>(null);

  const filteredStays = useMemo(() => {
    return stays.filter((s) => {
      if (!s.approved) return false;
      if (filterBySelectedDest && selectedDestinationId) {
        const matchesDest =
          s.destinationId === selectedDestinationId ||
          s.locationLabel.toLowerCase().includes(selectedDestinationId.replace('-', ' '));
        if (!matchesDest) return false;
      }
      if (category !== 'All' && s.category !== category) return false;
      if (reqGenerator && !s.generatorBackup) return false;
      if (reqHotWater && !s.hotWaterGeyser) return false;
      if (reqFamily && !s.coupleFamilyFriendly) return false;
      if (reqMeals && !s.indigenousMealPackage) return false;
      return true;
    });
  }, [stays, category, reqGenerator, reqHotWater, reqFamily, reqMeals, filterBySelectedDest, selectedDestinationId]);

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingStay) return;
    const mealCost = includeMeals ? 850 * nights : 0;
    const totalBdt = bookingStay.pricePerNightBdt * nights + mealCost;
    const advanceRatio = payFull ? 1 : bookingStay.advancePercent / 100;
    const advancePaidBdt = Math.round(totalBdt * advanceRatio);

    const cleanedWallet = mfsWallet.trim().replace(/\s+/g, '');
    const walletMasked =
      cleanedWallet.length >= 6
        ? `${cleanedWallet.slice(0, 4)}****${cleanedWallet.slice(-3)}`
        : '017****412';
    const methodPrefix = payMethod.slice(0, 2).toUpperCase();
    const transactionId = `TXN-${methodPrefix}${Math.floor(100000 + Math.random() * 900000)}`;
    const voucherCode = `VCH-${Math.floor(1000 + Math.random() * 9000)}`;

    const receipt: SavedStayBooking = {
      id: `STY-${Math.floor(10000 + Math.random() * 90000)}`,
      stayName: lang === 'bn' ? bookingStay.nameBn : bookingStay.name,
      location: bookingStay.locationLabel,
      checkInDate,
      nights,
      includeMeals,
      paymentMethod: payMethod,
      advancePaidBdt,
      totalBdt,
      transactionId,
      walletMasked,
      voucherCode,
      auditStatus: 'Pending Audit',
      status: 'Confirmed',
    };
    setConfirmedReceipt(receipt);
    onConfirmBooking(receipt);
  };

  return (
    <section id="stays" className="py-16 md:py-20 border-t border-slate-200 bg-white">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-8">
          <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
            {t.title}
          </h2>
        </div>

        {/* Category Tabs + Bangladesh Amenity Checkboxes */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200 mb-8">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
            {(
              ['All', 'Resort & Hotel', 'Eco-Cottage', 'Indigenous Homestay', 'Houseboat'] as StayCategoryFilter[]
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  category === cat
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { active: reqGenerator, toggle: () => setReqGenerator((v) => !v), label: t.filters.generator, Icon: Zap },
              { active: reqHotWater, toggle: () => setReqHotWater((v) => !v), label: t.filters.hotWater, Icon: Flame },
              { active: reqFamily, toggle: () => setReqFamily((v) => !v), label: t.filters.coupleFamily, Icon: ShieldCheck },
              { active: reqMeals, toggle: () => setReqMeals((v) => !v), label: t.filters.localKitchen, Icon: Utensils },
            ].map((f) => (
              <button
                key={f.label}
                type="button"
                onClick={f.toggle}
                aria-pressed={f.active}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  f.active
                    ? 'bg-emerald-50 border-emerald-700 text-emerald-900'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <f.Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{f.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Stays Grid */}
        {filteredStays.length === 0 ? (
          <div className="p-10 bg-slate-50 border border-slate-200 rounded-2xl text-center">
            <p className="text-sm font-medium text-slate-900">No stays match all selected filters.</p>
            <button
              type="button"
              onClick={() => {
                setCategory('All');
                setReqGenerator(false);
                setReqHotWater(false);
                setReqFamily(false);
                setReqMeals(false);
              }}
              className="mt-3 px-4 py-2 text-xs font-medium text-white bg-emerald-800 rounded-lg cursor-pointer"
            >
              Reset Stay Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStays.map((stay) => (
              <article
                key={stay.id}
                className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <p className="text-xs text-slate-500">
                    {stay.category} · {stay.locationLabel}
                  </p>
                  <h3 className="font-display text-xl font-semibold text-slate-900">
                    {lang === 'bn' ? stay.nameBn : stay.name}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Kitchen: {stay.mealHighlight}
                  </p>

                  {/* Clean Unboxed Specs */}
                  <ul className="space-y-1.5 text-xs text-slate-700 pt-1">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                      <span>
                        {stay.generatorBackup
                          ? '24-hr Generator / Solar Backup'
                          : 'Daytime Solar Only'}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                      <span>
                        {stay.hotWaterGeyser
                          ? 'Running Hot Water Geyser'
                          : 'Natural Ambient Water'}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                      <span>
                        {stay.coupleFamilyFriendly ? 'Couple & Family Friendly' : 'Group Dorm Only'} ·{' '}
                        <span className="font-mono-tabular">{stay.roomsAvailable} units open</span>
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-mono-tabular text-lg font-semibold text-slate-900">
                      ৳{stay.pricePerNightBdt.toLocaleString('en-US')}{' '}
                      <span className="text-xs font-normal text-slate-500">/ night</span>
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {stay.advancePercent}% advance ({stay.acceptedMethods.join(' · ')})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setBookingStay(stay);
                      setPayMethod(stay.acceptedMethods[0]);
                      setConfirmedReceipt(null);
                    }}
                    className="px-3.5 py-2 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {t.bookAdvance}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* MFS Partial-Advance Stay Checkout Modal */}
      {bookingStay && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setBookingStay(null)}
        >
          <div
            className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-200">
              <div>
                <p className="text-xs text-emerald-800 font-medium">
                  {bookingStay.category} · Host: {bookingStay.hostName}
                </p>
                <h3 className="font-display text-xl font-semibold text-slate-900 mt-0.5">
                  {lang === 'bn' ? bookingStay.nameBn : bookingStay.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setBookingStay(null)}
                aria-label="Close booking dialog"
                className="p-2 text-slate-500 hover:text-slate-900 rounded-lg border border-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {confirmedReceipt ? (
              <div className="p-5 bg-emerald-50 border border-emerald-700 rounded-xl space-y-3">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-800 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Booking Confirmed &amp; Voucher Issued ·{' '}
                      <span className="font-mono-tabular">{confirmedReceipt.id}</span>
                    </p>
                    <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                      Paid ৳{confirmedReceipt.advancePaidBdt.toLocaleString('en-US')} via{' '}
                      {confirmedReceipt.paymentMethod} (
                      <span className="font-mono-tabular">{confirmedReceipt.transactionId}</span>).
                      Remaining ৳
                      {(confirmedReceipt.totalBdt - confirmedReceipt.advancePaidBdt).toLocaleString(
                        'en-US'
                      )}{' '}
                      due upon check-in ({confirmedReceipt.checkInDate}). Voucher{' '}
                      <span className="font-mono-tabular font-semibold">
                        {confirmedReceipt.voucherCode}
                      </span>{' '}
                      is ready in My Trips.
                    </p>
                  </div>
                </div>
                <div className="space-y-2 pt-2">
                  {onNavigateToTab && (
                    <button
                      type="button"
                      onClick={() => {
                        setBookingStay(null);
                        onNavigateToTab('guides');
                      }}
                      className="w-full py-2.5 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg cursor-pointer transition-colors"
                    >
                      Step 4: Hire Local Guide / 4x4 Jeep for this Trip →
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setBookingStay(null)}
                    className="w-full py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer transition-colors"
                  >
                    Done (Saved in My Trips)
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirm} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Check-in Date
                    </label>
                    <input
                      type="date"
                      value={checkInDate}
                      onChange={(e) => setCheckInDate(e.target.value)}
                      required
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Nights
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={14}
                      value={nights}
                      onChange={(e) => setNights(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono-tabular"
                    />
                  </div>
                </div>

                <label className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer text-sm">
                  <span className="text-slate-800">
                    Include local/indigenous meal package (+৳850/night)
                  </span>
                  <input
                    type="checkbox"
                    checked={includeMeals}
                    onChange={(e) => setIncludeMeals(e.target.checked)}
                    className="w-4 h-4 accent-emerald-800"
                  />
                </label>

                <div>
                  <span className="block text-xs font-medium text-slate-700 mb-1.5">
                    Payment Method (MFS / Gateway)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {bookingStay.acceptedMethods.map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPayMethod(method)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                          payMethod === method
                            ? 'bg-emerald-50 border-emerald-700 text-emerald-900'
                            : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPayFull(false)}
                    className={`p-3 rounded-xl border text-left cursor-pointer ${
                      !payFull ? 'bg-emerald-50 border-emerald-700' : 'bg-white border-slate-200'
                    }`}
                  >
                    <p className="text-xs font-semibold text-slate-900">
                      {bookingStay.advancePercent}% Advance Now
                    </p>
                    <p className="text-[11px] text-slate-600 mt-0.5">Balance on arrival</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayFull(true)}
                    className={`p-3 rounded-xl border text-left cursor-pointer ${
                      payFull ? 'bg-emerald-50 border-emerald-700' : 'bg-white border-slate-200'
                    }`}
                  >
                    <p className="text-xs font-semibold text-slate-900">100% Full Payment</p>
                    <p className="text-[11px] text-slate-600 mt-0.5">Instant check-in pass</p>
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {payMethod} Mobile Number / Reference
                  </label>
                  <input
                    type="text"
                    value={mfsWallet}
                    onChange={(e) => setMfsWallet(e.target.value)}
                    placeholder="+880 17XX-XXXXXX"
                    required
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm"
                  />
                </div>

                <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500">Payable Today</p>
                    <p className="font-mono-tabular text-lg font-semibold text-slate-900">
                      ৳
                      {Math.round(
                        (bookingStay.pricePerNightBdt * nights + (includeMeals ? 850 * nights : 0)) *
                          (payFull ? 1 : bookingStay.advancePercent / 100)
                      ).toLocaleString('en-US')}
                    </p>
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-sm font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg cursor-pointer"
                  >
                    Confirm &amp; Save Pass
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
