import { useState } from 'react';
import { Check, MessageSquare, Phone, ShieldCheck, X } from 'lucide-react';
import { TourGuide } from '../data/bangladeshPlatformData';
import { Lang, TRANSLATIONS } from '../i18n/translations';

export type GuideBookingStatus =
  | 'Requested'
  | 'Guide Proposal'
  | 'Countered'
  | 'Traveler Countered'
  | 'Confirmed'
  | 'Completed'
  | 'Declined';

export interface NegotiationRound {
  by: 'traveler' | 'guide';
  amountBdt: number;
  note: string;
  timestamp: string;
}

export interface LogisticsBreakdown {
  guideFeeBdt: number;
  transportFeeBdt: number;
  permitAllowanceBdt: number;
  platformFeeBdt: number;
  netGuideBdt: number;
}

export interface BookingChatMessage {
  sender: string;
  role: 'traveler' | 'guide';
  text: string;
  timestamp: string;
}

export interface SavedGuideBooking {
  id: string;
  userId?: string;
  guideId?: string;
  guideOwnerUid?: string;
  guideName: string;
  travelerName?: string;
  travelerPhone?: string;
  tripDate: string;
  durationDays?: number;
  groupSize: number;
  meetupLocation: string;
  district: string;
  phone: string;
  packageType: string;
  offeredFeeBdt: number;
  rateBdt: number;
  counterFeeBdt?: number;
  counterNote?: string;
  initiatedBy?: 'traveler' | 'guide';
  openRequestId?: string;
  negotiationHistory?: NegotiationRound[];
  logisticsBreakdown?: LogisticsBreakdown;
  chatMessages?: BookingChatMessage[];
  voucherCode?: string;
  status: GuideBookingStatus;
}

interface GuidesSectionProps {
  lang: Lang;
  guides: TourGuide[];
  onBookGuide: (booking: SavedGuideBooking) => void;
  selectedDestinationId?: string | null;
  onNavigateToTab?: (tab: 'transit' | 'stays' | 'quote' | 'trips') => void;
}

export function GuidesSection({
  lang,
  guides,
  onBookGuide,
  selectedDestinationId,
  onNavigateToTab,
}: GuidesSectionProps) {
  const t = TRANSLATIONS[lang].guides;
  const [rateMode, setRateMode] = useState<'guide-only' | 'package'>('guide-only');
  const [activeGuide, setActiveGuide] = useState<TourGuide | null>(null);
  const [modalTab, setModalTab] = useState<'hire' | 'chat'>('hire');

  // Hire Request Form Fields
  const [travelerName, setTravelerName] = useState('Rashedul Karim');
  const [travelerPhone, setTravelerPhone] = useState('+880 1715-882410');
  const [tripDate, setTripDate] = useState('2026-12-22');
  const [groupSize, setGroupSize] = useState(4);
  const [meetupLocation, setMeetupLocation] = useState('');
  const [offeredFeeBdt, setOfferedFeeBdt] = useState(1500);

  // Direct Chat State
  const [messageInput, setMessageInput] = useState('');
  const [messages, setMessages] = useState<Record<string, { sender: string; text: string }[]>>({});
  const [bookedConfirm, setBookedConfirm] = useState<SavedGuideBooking | null>(null);

  const openGuideModal = (guide: TourGuide, initialTab: 'hire' | 'chat') => {
    setActiveGuide(guide);
    setModalTab(initialTab);
    setBookedConfirm(null);
    const defaultFee = rateMode === 'package' ? guide.packageRateBdt : guide.dailyRateBdt;
    setOfferedFeeBdt(defaultFee);
    setMeetupLocation(
      guide.district.includes('Bandarban')
        ? 'Ruma Bazar Jeep Ghat'
        : guide.district.includes('Sunamganj')
        ? 'Tahirpur Boating Ghat'
        : guide.district.includes('Khulna')
        ? 'Mongla Forest Checkpost Pier'
        : `${guide.district.split('(')[0].trim()} Checkpost`
    );
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeGuide || !messageInput.trim()) return;
    const gId = activeGuide.id;
    const existing = messages[gId] ?? [
      {
        sender: activeGuide.name,
        text: `Nomoshkar / Assalamu Alaikum! Happy to guide you in ${activeGuide.district}. Share your arrival dates and group size.`,
      },
    ];
    setMessages({
      ...messages,
      [gId]: [...existing, { sender: 'You', text: messageInput.trim() }],
    });
    setMessageInput('');
  };

  const handleConfirmGuide = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeGuide) return;
    const isPkg = rateMode === 'package';
    const cleanFee = Math.max(800, Number(offeredFeeBdt) || activeGuide.dailyRateBdt);
    const booking: SavedGuideBooking = {
      id: `GDE-${Math.floor(10000 + Math.random() * 90000)}`,
      guideId: activeGuide.id,
      guideName: lang === 'bn' ? activeGuide.nameBn : activeGuide.name,
      travelerName: travelerName.trim() || 'Traveler Member',
      travelerPhone: travelerPhone.trim() || '+880 1711-000000',
      tripDate,
      groupSize: Math.max(1, groupSize),
      meetupLocation: meetupLocation.trim() || `${activeGuide.district} Main Ghat`,
      district: activeGuide.district,
      phone: activeGuide.phone,
      packageType: isPkg ? activeGuide.packageLabel : 'Guide Only',
      offeredFeeBdt: cleanFee,
      rateBdt: cleanFee,
      durationDays: 2,
      initiatedBy: 'traveler',
      negotiationHistory: [
        {
          by: 'traveler',
          amountBdt: cleanFee,
          note: `Initial hire request (${isPkg ? activeGuide.packageLabel : 'Guide Only'})`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ],
      voucherCode: `VCH-G${Math.floor(100 + Math.random() * 900)}`,
      status: 'Requested',
    };
    onBookGuide(booking);
    setBookedConfirm(booking);
  };

  return (
    <section id="guides" className="py-16 md:py-20 border-t border-slate-200 bg-slate-50">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
              {t.title}
            </h2>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit shrink-0">
            <button
              type="button"
              onClick={() => setRateMode('guide-only')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                rateMode === 'guide-only'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.guideOnly}
            </button>
            <button
              type="button"
              onClick={() => setRateMode('package')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                rateMode === 'package'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.guideWithTransport}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {guides
            .filter((g) => g.status === 'Active' && (!selectedDestinationId || g.destinationId === selectedDestinationId))
            .map((guide) => {
              const displayPrice =
                rateMode === 'package' ? guide.packageRateBdt : guide.dailyRateBdt;
              return (
                <article
                  key={guide.id}
                  className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs text-slate-500">
                          {guide.district} ·{' '}
                          <span className="font-mono-tabular">
                            {guide.rating.toFixed(2)} ★ ({guide.tripsCompleted} trips)
                          </span>
                        </p>
                        <h3 className="font-display text-xl font-semibold text-slate-900 mt-1">
                          {lang === 'bn' ? guide.nameBn : guide.name}
                        </h3>
                      </div>
                      <span
                        className={`font-mono-tabular text-xs font-medium shrink-0 ${
                          guide.availableThisWeek ? 'text-emerald-800' : 'text-amber-800'
                        }`}
                      >
                        {guide.availableThisWeek ? 'Available' : 'Busy / On Tour'}
                      </span>
                    </div>

                    <p className="text-sm text-slate-700">{guide.specialty}</p>

                    {/* Verification, Clearance IDs & Languages (Clean Unboxed Inline Text) */}
                    <div className="space-y-1.5 text-xs text-slate-600 pt-1">
                      <p className="flex items-start gap-2 text-slate-800 font-medium">
                        <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>
                          {guide.nidVerified ? 'NID Verified' : 'NID Pending'} (
                          <span className="font-mono-tabular">{guide.nidNumber}</span>) ·{' '}
                          {guide.touristPoliceCleared
                            ? 'Tourist Police Cleared'
                            : 'Police Check Pending'}{' '}
                          (<span className="font-mono-tabular">{guide.policeClearanceId}</span>)
                          {guide.indigenousResidentBadge
                            ? ` · ${guide.indigenousResidentBadge}`
                            : ''}
                        </span>
                      </p>
                      {guide.communityCert && (
                        <p className="text-slate-600">Certification: {guide.communityCert}</p>
                      )}
                      <p>Languages: {guide.languages.join(' · ')}</p>
                      {rateMode === 'package' && (
                        <p className="text-emerald-800 font-medium">
                          Includes: {guide.packageLabel}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-mono-tabular text-lg font-semibold text-slate-900">
                        ৳{displayPrice.toLocaleString('en-US')}{' '}
                        <span className="text-xs font-normal text-slate-500">/ day</span>
                      </p>
                      <p className="font-mono-tabular text-[11px] text-slate-500 flex items-center gap-1">
                        <Phone className="w-3 h-3" aria-hidden="true" />
                        <span>{guide.phone}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openGuideModal(guide, 'chat')}
                        className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Chat
                      </button>
                      <button
                        type="button"
                        onClick={() => openGuideModal(guide, 'hire')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Direct Hire</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
        </div>
      </div>

      {/* Direct Hire Request & In-App Chat Modal */}
      {activeGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveGuide(null)}
        >
          <div
            className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-200">
              <div>
                <p className="text-xs text-emerald-800 font-medium">
                  {activeGuide.nidNumber} · {activeGuide.policeClearanceId}
                </p>
                <h3 className="font-display text-xl font-semibold text-slate-900">
                  {lang === 'bn' ? activeGuide.nameBn : activeGuide.name}
                </h3>
                <p className="font-mono-tabular text-xs text-slate-500 mt-0.5">
                  {activeGuide.district} · Direct Phone: {activeGuide.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGuide(null)}
                aria-label="Close guide modal"
                className="p-2 text-slate-500 hover:text-slate-900 rounded-lg border border-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
              <button
                type="button"
                onClick={() => setModalTab('hire')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                  modalTab === 'hire' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Send Hire Request
              </button>
              <button
                type="button"
                onClick={() => setModalTab('chat')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                  modalTab === 'chat' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                In-App Chat
              </button>
            </div>

            {modalTab === 'chat' ? (
              <div className="space-y-3">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 h-48 overflow-y-auto space-y-2.5">
                  {(
                    messages[activeGuide.id] ?? [
                      {
                        sender: activeGuide.name,
                        text: `Hello! I am ${activeGuide.name} (${activeGuide.languages.join(', ')}). Let me know your dates and meetup point for ${activeGuide.district}.`,
                      },
                    ]
                  ).map((msg, i) => (
                    <div
                      key={i}
                      className={`p-2.5 rounded-lg text-xs max-w-[85%] ${
                        msg.sender === 'You'
                          ? 'ml-auto bg-emerald-800 text-white'
                          : 'bg-white border border-slate-200 text-slate-800'
                      }`}
                    >
                      <p className="font-semibold mb-0.5 opacity-80">{msg.sender}</p>
                      <p>{msg.text}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <input
                    type="text"
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    placeholder="Ask about trail flow, Chander Gari timing, or permit..."
                    className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    Send
                  </button>
                </form>
              </div>
            ) : bookedConfirm ? (
              <div className="p-4 bg-emerald-50 border border-emerald-700 rounded-xl space-y-3 text-xs">
                <div className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-semibold text-slate-900">
                      Hire Request Sent ·{' '}
                      <span className="font-mono-tabular">{bookedConfirm.id}</span>
                    </p>
                    <p className="text-slate-700">
                      Offered ৳{bookedConfirm.offeredFeeBdt.toLocaleString('en-US')} for{' '}
                      {bookedConfirm.groupSize} traveler(s) on {bookedConfirm.tripDate} at{' '}
                      {bookedConfirm.meetupLocation}. Track guide approval or counter-offers in My
                      Trips.
                    </p>
                  </div>
                </div>
                <div className="space-y-2 pt-2">
                  {onNavigateToTab && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveGuide(null);
                        onNavigateToTab('trips');
                      }}
                      className="w-full py-2.5 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg cursor-pointer transition-colors"
                    >
                      Step 5: View Proposal Status &amp; Vouchers in My Trips →
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveGuide(null)}
                    className="w-full py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer transition-colors"
                  >
                    Done (Saved in My Trips)
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmGuide} className="space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Traveler Name</label>
                    <input
                      type="text"
                      required
                      value={travelerName}
                      onChange={(e) => setTravelerName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Client Contact Phone
                    </label>
                    <input
                      type="tel"
                      required
                      value={travelerPhone}
                      onChange={(e) => setTravelerPhone(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono-tabular"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Tour Date</label>
                    <input
                      type="date"
                      required
                      value={tripDate}
                      onChange={(e) => setTripDate(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono-tabular"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Group Size</label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      required
                      value={groupSize}
                      onChange={(e) => setGroupSize(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono-tabular"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Meetup Checkpost / Ghat
                    </label>
                    <input
                      type="text"
                      required
                      value={meetupLocation}
                      onChange={(e) => setMeetupLocation(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Offered Daily Fee (৳ BDT)
                    </label>
                    <input
                      type="number"
                      min={800}
                      step={100}
                      required
                      value={offeredFeeBdt}
                      onChange={(e) => setOfferedFeeBdt(Number(e.target.value) || 0)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm font-mono-tabular font-semibold"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
                  <p className="text-slate-500">
                    Scope: {rateMode === 'package' ? activeGuide.packageLabel : 'Guide Only'}
                  </p>
                  <button
                    type="submit"
                    className="px-4 py-2.5 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    Send Direct Hire Request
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
