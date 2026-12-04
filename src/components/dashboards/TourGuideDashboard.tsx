import { useMemo, useState } from 'react';
import {
  CalendarCheck,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Download,
  LayoutDashboard,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  ShieldCheck,
  Wallet,
  X,
} from 'lucide-react';
import { Destination } from '../../data/destinations';
import {
  CommunityPost,
  GuideWithdrawal,
  TourGuide,
} from '../../data/bangladeshPlatformData';
import { Lang } from '../../i18n/translations';
import { SavedGuideBooking } from '../GuidesSection';
import { DashboardLayout, SidebarNavItem } from './DashboardLayout';

export type GuideTab = 'overview' | 'requests' | 'checklists' | 'payouts' | 'qa';

interface TourGuideDashboardProps {
  lang: Lang;
  guides: TourGuide[];
  activeGuideId: string;
  onSelectActiveGuide: (id: string) => void;
  onToggleGuideAvailability: (id: string) => void;
  onUpdateGuideRates: (id: string, dailyRateBdt: number, packageRateBdt: number) => void;
  guideBookings: SavedGuideBooking[];
  onUpdateGuideBookingStatus: (
    id: string,
    status: 'Requested' | 'Countered' | 'Confirmed' | 'Completed' | 'Declined'
  ) => void;
  onCounterGuideBooking: (id: string, counterFeeBdt: number, counterNote: string) => void;
  guideWithdrawals: GuideWithdrawal[];
  onWithdrawEarnings: (withdrawal: GuideWithdrawal) => void;
  destinations: Destination[];
  onUpdateDestinationCondition: (destId: string, liveCondition: string) => void;
  communityPosts: CommunityPost[];
  onAddReply: (postId: string, text: string) => void;
  controlledTab?: GuideTab;
  onTabChange?: (tab: GuideTab) => void;
}

const CHECKPOST_PROCEDURES = [
  {
    id: 'proc-nid',
    title: 'Original NID / Passport Manifest Verified',
    detail: 'Confirm every traveler carries physical NID or Hill Tracts foreign permit copy.',
  },
  {
    id: 'proc-convoy',
    title: 'Baghaihat Army Convoy / Thanchi BGB Entry Logged',
    detail: 'Submit group roster 20 minutes prior to 10:30 AM or 3:00 PM escort cutoff.',
  },
  {
    id: 'proc-vessel',
    title: 'Lifejackets, Solar Backup & Boat Union Fare Confirmed',
    detail: 'Inspect trawler/houseboat safety gear and lock union-rate receipt.',
  },
  {
    id: 'proc-lnt',
    title: 'Leave No Trace & Single-Use Plastic Briefing',
    detail: 'Distribute reusable water flasks; verify Saint Martin’s & forest compliance.',
  },
];

export function TourGuideDashboard({
  lang,
  guides,
  activeGuideId,
  onSelectActiveGuide,
  onToggleGuideAvailability,
  onUpdateGuideRates,
  guideBookings,
  onUpdateGuideBookingStatus,
  onCounterGuideBooking,
  guideWithdrawals,
  onWithdrawEarnings,
  destinations,
  onUpdateDestinationCondition,
  communityPosts,
  onAddReply,
  controlledTab,
  onTabChange,
}: TourGuideDashboardProps) {
  const [internalTab, setInternalTab] = useState<GuideTab>('overview');
  const activeTab = controlledTab ?? internalTab;
  const setActiveTab = (tab: GuideTab) => {
    setInternalTab(tab);
    onTabChange?.(tab);
  };
  const [bookingFilter, setBookingFilter] = useState<
    'All' | 'Requested' | 'Countered' | 'Confirmed' | 'Completed'
  >('All');
  const [payoutSearch, setPayoutSearch] = useState('');

  // Active Guide selection
  const activeGuide = useMemo(
    () => guides.find((g) => g.id === activeGuideId) ?? guides[0],
    [guides, activeGuideId]
  );

  // Rate editor local state synced on save
  const [dailyDraft, setDailyDraft] = useState<string>(String(activeGuide.dailyRateBdt));
  const [packageDraft, setPackageDraft] = useState<string>(String(activeGuide.packageRateBdt));
  const [rateSavedNotice, setRateSavedNotice] = useState(false);

  // Counter-offer drawer state
  const [counterTarget, setCounterTarget] = useState<SavedGuideBooking | null>(null);
  const [counterFeeDraft, setCounterFeeDraft] = useState('');
  const [counterNoteDraft, setCounterNoteDraft] = useState('');

  // Simulated Instant bKash/Nagad Withdrawal Form
  const [withdrawMethod, setWithdrawMethod] = useState<'bKash' | 'Nagad'>('bKash');
  const [withdrawAccount, setWithdrawAccount] = useState(activeGuide.phone);
  const [withdrawAmount, setWithdrawAmount] = useState('1500');
  const [withdrawNotice, setWithdrawNotice] = useState<string | null>(null);

  // Checkpost procedure checkboxes + live trail note form
  const [checkedProcedures, setCheckedProcedures] = useState<Record<string, boolean>>({
    'proc-nid': true,
    'proc-convoy': false,
    'proc-vessel': true,
    'proc-lnt': false,
  });
  const [fieldDestId, setFieldDestId] = useState<string>(
    activeGuide.destinationId || destinations[0].id
  );
  const [fieldConditionNote, setFieldConditionNote] = useState('');
  const [conditionUpdatedNotice, setConditionUpdatedNotice] = useState(false);

  // Traveler Chat Modal
  const [chatBooking, setChatBooking] = useState<SavedGuideBooking | null>(null);
  const [chatMessages, setChatMessages] = useState<
    Record<string, { sender: string; text: string }[]>
  >({});
  const [chatDraft, setChatDraft] = useState('');

  // Community reply drafts
  const [qaDrafts, setQaDrafts] = useState<Record<string, string>>({});

  // Bookings belonging to active guide
  const myBookings = useMemo(
    () =>
      guideBookings.filter(
        (b) => !b.guideId || b.guideId === activeGuide.id || b.guideName === activeGuide.name
      ),
    [guideBookings, activeGuide]
  );

  const filteredBookings = useMemo(() => {
    if (bookingFilter === 'All') return myBookings;
    return myBookings.filter((b) => b.status === bookingFilter);
  }, [myBookings, bookingFilter]);

  const confirmedUpcomingTours = useMemo(
    () => myBookings.filter((b) => b.status === 'Confirmed'),
    [myBookings]
  );

  const requestedCount = myBookings.filter((b) => b.status === 'Requested').length;
  const confirmedCount = confirmedUpcomingTours.length;
  const completedCount = myBookings.filter((b) => b.status === 'Completed').length;

  const myWithdrawals = useMemo(
    () => guideWithdrawals.filter((w) => w.guideId === activeGuide.id),
    [guideWithdrawals, activeGuide.id]
  );

  const totalEscrowNetBdt = myBookings
    .filter((b) => b.status === 'Confirmed' || b.status === 'Completed')
    .reduce((sum, b) => sum + Math.round(b.rateBdt * 0.92), 0);
  const baselineEarnedBdt = 6400; // Prior settled trips balance ready for payout
  const totalWithdrawnBdt = myWithdrawals.reduce((sum, w) => sum + w.amountBdt, 0);
  const withdrawableBalanceBdt = Math.max(
    0,
    baselineEarnedBdt + totalEscrowNetBdt - totalWithdrawnBdt
  );

  const navItems: SidebarNavItem[] = [
    { id: 'overview', label: 'Overview & KYC Card', icon: LayoutDashboard },
    {
      id: 'requests',
      label: 'Hire Requests & Tours',
      icon: CalendarCheck,
      count: requestedCount + confirmedCount,
    },
    { id: 'checklists', label: 'Checkpost Procedures', icon: ClipboardCheck },
    { id: 'payouts', label: 'Earnings & Withdrawals', icon: Wallet },
    {
      id: 'qa',
      label: 'Local Q&A Desk',
      icon: MessageSquare,
      count: communityPosts.filter((p) => !p.flagged).length,
    },
  ];

  const handleSaveRates = (e: React.FormEvent) => {
    e.preventDefault();
    const d = Math.max(500, Number(dailyDraft) || activeGuide.dailyRateBdt);
    const p = Math.max(1000, Number(packageDraft) || activeGuide.packageRateBdt);
    onUpdateGuideRates(activeGuide.id, d, p);
    setRateSavedNotice(true);
    window.setTimeout(() => setRateSavedNotice(false), 2500);
  };

  const handleSubmitCounter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!counterTarget) return;
    const fee = Math.max(500, Number(counterFeeDraft) || counterTarget.offeredFeeBdt);
    onCounterGuideBooking(
      counterTarget.id,
      fee,
      counterNoteDraft.trim() || 'Includes Chander Gari fuel & hill permit fee adjustment'
    );
    setCounterTarget(null);
    setCounterFeeDraft('');
    setCounterNoteDraft('');
  };

  const handleInstantWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Math.min(withdrawableBalanceBdt, Math.max(100, Number(withdrawAmount) || 0));
    if (amount <= 0) return;
    const entry: GuideWithdrawal = {
      id: `WDL-${Math.floor(10000 + Math.random() * 90000)}`,
      guideId: activeGuide.id,
      method: withdrawMethod,
      accountNumber: withdrawAccount.trim() || activeGuide.phone,
      amountBdt: amount,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'Settled Instant',
    };
    onWithdrawEarnings(entry);
    setWithdrawNotice(
      `Settled ৳${amount.toLocaleString('en-US')} to ${withdrawMethod} (${entry.accountNumber}) · Ref ${entry.id}`
    );
    window.setTimeout(() => setWithdrawNotice(null), 4000);
  };

  const handleFieldConditionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fieldConditionNote.trim()) return;
    onUpdateDestinationCondition(fieldDestId, fieldConditionNote.trim());
    setFieldConditionNote('');
    setConditionUpdatedNotice(true);
    window.setTimeout(() => setConditionUpdatedNotice(false), 2500);
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatBooking || !chatDraft.trim()) return;
    const key = chatBooking.id;
    const existing = chatMessages[key] ?? [
      {
        sender: chatBooking.travelerName || 'Traveler',
        text: `Hi ${activeGuide.name}, confirming pickup at ${chatBooking.meetupLocation} for ${chatBooking.tripDate}.`,
      },
    ];
    setChatMessages({
      ...chatMessages,
      [key]: [...existing, { sender: activeGuide.name, text: chatDraft.trim() }],
    });
    setChatDraft('');
  };

  const handleExportPayoutsCsv = () => {
    const rows = [
      ['Booking ID', 'Traveler', 'District', 'Meetup', 'Rate (BDT)', 'Status'].join(','),
      ...myBookings.map((b) =>
        [
          b.id,
          `"${b.travelerName || 'Traveler Member'}"`,
          `"${b.district}"`,
          `"${b.meetupLocation}"`,
          String(b.rateBdt),
          b.status,
        ].join(',')
      ),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BrhomonBD-Guide-Payouts-${activeGuide.id}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const currentTabLabel = navItems.find((i) => i.id === activeTab)?.label ?? 'Overview';

  return (
    <DashboardLayout
      roleTitle={lang === 'bn' ? 'ট্যুর গাইড ড্যাশবোর্ড' : 'Tour Guide Dashboard'}
      roleSubtitle="Provider Portal · Verified Field Escort"
      breadcrumbCurrent={currentTabLabel}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={(id) => setActiveTab(id as GuideTab)}
      sidebarFooter={
        <div className="space-y-1.5">
          <p className="font-semibold text-slate-900">KYC Clearance ID</p>
          <p className="font-mono-tabular text-[11px] text-slate-700">{activeGuide.nidNumber}</p>
          <p className="font-mono-tabular text-[11px] text-emerald-800 font-medium">
            {activeGuide.policeClearanceId}
          </p>
        </div>
      }
      headerActions={
        <div className="flex items-center gap-2 text-xs">
          <label htmlFor="guide-profile-switch" className="text-slate-500 whitespace-nowrap">
            Active Guide:
          </label>
          <select
            id="guide-profile-switch"
            value={activeGuide.id}
            onChange={(e) => {
              const next = guides.find((g) => g.id === e.target.value);
              onSelectActiveGuide(e.target.value);
              if (next) {
                setDailyDraft(String(next.dailyRateBdt));
                setPackageDraft(String(next.packageRateBdt));
                setWithdrawAccount(next.phone);
                setFieldDestId(next.destinationId);
              }
            }}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900"
          >
            {guides.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} ({g.district})
              </option>
            ))}
          </select>
        </div>
      }
    >
      {/* TAB 1: OVERVIEW, KYC CARD, AVAILABILITY SWITCHER & CONFIRMED TOURS */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* KYC & Verification Status Card + Availability Switcher */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="space-y-1.5">
                <p className="text-xs text-slate-500">
                  {activeGuide.district} ·{' '}
                  <span className="font-mono-tabular">
                    {activeGuide.rating.toFixed(2)} ★ ({activeGuide.tripsCompleted} trips)
                  </span>{' '}
                  · Account: <span className="font-medium text-slate-900">{activeGuide.status}</span>
                </p>
                <h1 className="font-display text-2xl font-semibold text-slate-900">
                  {lang === 'bn' ? activeGuide.nameBn : activeGuide.name}
                </h1>
                <p className="text-sm text-slate-600">{activeGuide.specialty}</p>
              </div>

              {/* Availability Switcher ("Available" vs "Busy / On Tour") */}
              <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
                <span className="text-[11px] font-medium text-slate-500">
                  Availability Switcher
                </span>
                <div
                  className="inline-flex items-center p-1 bg-slate-100 border border-slate-200 rounded-lg"
                  role="group"
                  aria-label="Toggle guide availability"
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (!activeGuide.availableThisWeek) {
                        onToggleGuideAvailability(activeGuide.id);
                      }
                    }}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeGuide.availableThisWeek
                        ? 'bg-emerald-800 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Available
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (activeGuide.availableThisWeek) {
                        onToggleGuideAvailability(activeGuide.id);
                      }
                    }}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      !activeGuide.availableThisWeek
                        ? 'bg-amber-800 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Busy / On Tour
                  </button>
                </div>
              </div>
            </div>

            {/* Public KYC & Verification Status Strip */}
            <div className="pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
                <p className="text-slate-500 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                  <span>National ID (NID)</span>
                </p>
                <p className="font-mono-tabular font-semibold text-slate-900">
                  {activeGuide.nidNumber}
                </p>
                <p
                  className={`font-medium ${
                    activeGuide.nidVerified ? 'text-emerald-800' : 'text-amber-800'
                  }`}
                >
                  {activeGuide.nidVerified ? 'Verified by BrhomonBD KYC' : 'Verification Pending'}
                </p>
              </div>

              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
                <p className="text-slate-500 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                  <span>Tourist Police Clearance</span>
                </p>
                <p className="font-mono-tabular font-semibold text-slate-900">
                  {activeGuide.policeClearanceId}
                </p>
                <p
                  className={`font-medium ${
                    activeGuide.touristPoliceCleared ? 'text-emerald-800' : 'text-amber-800'
                  }`}
                >
                  {activeGuide.touristPoliceCleared
                    ? 'Active Tourist Police Clearance'
                    : 'Clearance Under Review'}
                </p>
              </div>

              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
                <p className="text-slate-500">Indigenous &amp; Community Certification</p>
                <p className="font-semibold text-slate-900">
                  {activeGuide.indigenousResidentBadge || 'District Heritage Specialist'}
                </p>
                <p className="text-slate-600">
                  {activeGuide.communityCert || 'Verified Local Trail Certification'}
                </p>
              </div>
            </div>
          </div>

          {/* 4-Column Guide KPI Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs text-slate-500">Incoming Hire Requests</p>
              <p className="font-mono-tabular text-2xl font-semibold text-amber-800 mt-1">
                {requestedCount}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">Accept, counter, or decline</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs text-slate-500">Confirmed Upcoming Tours</p>
              <p className="font-mono-tabular text-2xl font-semibold text-slate-900 mt-1">
                {confirmedCount}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">Meetup checkpoints active</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs text-slate-500">Completed Tours</p>
              <p className="font-mono-tabular text-2xl font-semibold text-emerald-800 mt-1">
                {completedCount + activeGuide.tripsCompleted}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">Verified checkpost logs</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs text-slate-500">Withdrawable Balance</p>
              <p className="font-mono-tabular text-2xl font-semibold text-emerald-800 mt-1">
                ৳{withdrawableBalanceBdt.toLocaleString('en-US')}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">Instant bKash / Nagad payout</p>
            </div>
          </div>

          {/* Confirmed Upcoming Tours + Daily Rate Card Editor */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    Confirmed Upcoming Tours
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Assigned checkpost meetup locations and direct client dial links.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('requests')}
                  className="text-xs font-medium text-emerald-800 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Manage All Requests
                </button>
              </div>

              {confirmedUpcomingTours.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center bg-slate-50 border border-slate-200 rounded-lg">
                  No confirmed tours scheduled. Accept an incoming traveler request in Hire Requests
                  to view meetup details here.
                </p>
              ) : (
                <div className="divide-y divide-slate-200">
                  {confirmedUpcomingTours.map((tour) => (
                    <div
                      key={tour.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1">
                        <p className="font-semibold text-slate-900 text-sm">
                          {tour.travelerName || 'Traveler Group'} ·{' '}
                          <span className="font-mono-tabular text-xs font-medium text-slate-600">
                            {tour.groupSize} pax · {tour.tripDate}
                          </span>
                        </p>
                        <p className="text-emerald-900 font-medium flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Meetup: {tour.meetupLocation}</span>
                        </p>
                        <p className="text-slate-500">
                          {tour.id} · {tour.packageType} · Agreed{' '}
                          <span className="font-mono-tabular font-semibold text-slate-800">
                            ৳{tour.rateBdt.toLocaleString('en-US')}/day
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <a
                          href={`tel:${(tour.travelerPhone || '+8801711000000').replace(/[^0-9+]/g, '')}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-700 text-emerald-900 hover:bg-emerald-100 rounded-lg font-mono-tabular font-medium whitespace-nowrap"
                        >
                          <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{tour.travelerPhone || '+880 1711-000000'}</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => setChatBooking(tour)}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-medium cursor-pointer"
                        >
                          Chat
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={handleSaveRates}
              className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Manage Daily Rate Card (BDT)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Updates reflect immediately on the Traveler Guide Marketplace.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="guide-daily-rate"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Guide Only / Day (৳)
                  </label>
                  <input
                    id="guide-daily-rate"
                    type="number"
                    min={500}
                    step={100}
                    value={dailyDraft}
                    onChange={(e) => setDailyDraft(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono-tabular text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label
                    htmlFor="guide-pkg-rate"
                    className="block text-xs font-medium text-slate-700 mb-1"
                  >
                    Guide + Transport (৳)
                  </label>
                  <input
                    id="guide-pkg-rate"
                    type="number"
                    min={1000}
                    step={100}
                    value={packageDraft}
                    onChange={(e) => setPackageDraft(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono-tabular text-sm text-slate-900"
                  />
                </div>
              </div>

              <p className="text-xs text-slate-600">
                Bundled Scope: <span className="font-medium">{activeGuide.packageLabel}</span>
              </p>

              <div className="flex items-center justify-between pt-2">
                {rateSavedNotice ? (
                  <span className="text-xs font-medium text-emerald-800 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" />
                    Rate card synced
                  </span>
                ) : (
                  <span />
                )}
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg cursor-pointer"
                >
                  Save Rate Card
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TAB 2: INCOMING HIRE REQUESTS MANAGER */}
      {activeTab === 'requests' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-xl font-semibold text-slate-900">
                Incoming Hire Requests &amp; Tour Manager
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Inspect group size, dates, meetup points, and offered BDT fees. Accept, submit a
                counter-offer, or decline.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
              {(['All', 'Requested', 'Countered', 'Confirmed', 'Completed'] as const).map(
                (status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setBookingFilter(status)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
                      bookingFilter === status
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {status}
                  </button>
                )
              )}
            </div>
          </div>

          {filteredBookings.length === 0 ? (
            <div className="p-10 text-center bg-slate-50 border border-slate-200 rounded-xl">
              <p className="text-sm font-medium text-slate-800">
                No {bookingFilter === 'All' ? '' : bookingFilter.toLowerCase()} hire requests found
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Traveler requests submitted for {activeGuide.name} appear here immediately.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2.5 pr-4 font-medium">Request ID</th>
                    <th className="py-2.5 pr-4 font-medium">Traveler, Group &amp; Date</th>
                    <th className="py-2.5 pr-4 font-medium">Meetup &amp; Scope</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Offered Fee</th>
                    <th className="py-2.5 pr-4 font-medium">Status</th>
                    <th className="py-2.5 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  {filteredBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50">
                      <td className="py-3 pr-4 font-mono-tabular font-semibold text-slate-900">
                        {b.id}
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-slate-900">
                          {b.travelerName || 'Traveler Member'} ({b.groupSize} pax)
                        </p>
                        <p className="text-[11px] text-slate-500 font-mono-tabular">
                          {b.tripDate} ·{' '}
                          <a
                            href={`tel:${(b.travelerPhone || '+8801711000000').replace(/[^0-9+]/g, '')}`}
                            className="text-emerald-800 hover:underline"
                          >
                            {b.travelerPhone || '+880 1711-000000'}
                          </a>
                        </p>
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-slate-800">{b.meetupLocation}</p>
                        <p className="text-[11px] text-slate-500 max-w-[220px] truncate">
                          {b.packageType}
                        </p>
                      </td>
                      <td className="py-3 pr-4 text-right font-mono-tabular">
                        <p className="font-semibold text-slate-900">
                          ৳{b.offeredFeeBdt.toLocaleString('en-US')}
                        </p>
                        {b.counterFeeBdt && (
                          <p className="text-[11px] text-amber-800">
                            Counter: ৳{b.counterFeeBdt.toLocaleString('en-US')}
                          </p>
                        )}
                      </td>
                      <td className="py-3 pr-4 font-medium">
                        <span
                          className={
                            b.status === 'Completed' || b.status === 'Confirmed'
                              ? 'text-emerald-800'
                              : b.status === 'Declined'
                              ? 'text-red-700'
                              : 'text-amber-800'
                          }
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex flex-wrap justify-end items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setChatBooking(b)}
                            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-md cursor-pointer"
                          >
                            Chat
                          </button>
                          {(b.status === 'Requested' || b.status === 'Countered') && (
                            <>
                              <button
                                type="button"
                                onClick={() => onUpdateGuideBookingStatus(b.id, 'Confirmed')}
                                className="px-2.5 py-1 bg-emerald-800 hover:bg-emerald-900 text-white rounded-md cursor-pointer"
                              >
                                Accept
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setCounterTarget(b);
                                  setCounterFeeDraft(String(b.offeredFeeBdt + 500));
                                  setCounterNoteDraft('');
                                }}
                                className="px-2.5 py-1 bg-amber-50 border border-amber-300 hover:bg-amber-100 text-amber-900 rounded-md cursor-pointer"
                              >
                                Counter
                              </button>
                              <button
                                type="button"
                                onClick={() => onUpdateGuideBookingStatus(b.id, 'Declined')}
                                className="px-2.5 py-1 bg-white border border-slate-200 hover:bg-red-50 text-red-700 rounded-md cursor-pointer"
                              >
                                Decline
                              </button>
                            </>
                          )}
                          {b.status === 'Confirmed' && (
                            <button
                              type="button"
                              onClick={() => onUpdateGuideBookingStatus(b.id, 'Completed')}
                              className="px-2.5 py-1 bg-emerald-800 hover:bg-emerald-900 text-white rounded-md cursor-pointer"
                            >
                              Complete &amp; Release
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: CHECKPOST & TRAIL PROCEDURES */}
      {activeTab === 'checklists' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Pre-Departure Checkpost &amp; Safety Procedures
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Standard verification items before departing Thanchi, Baghaihat, Tahirpur, or
                Mongla piers.
              </p>
            </div>

            <div className="divide-y divide-slate-200">
              {CHECKPOST_PROCEDURES.map((proc) => {
                const checked = Boolean(checkedProcedures[proc.id]);
                return (
                  <label
                    key={proc.id}
                    className="py-3.5 flex items-start gap-3 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setCheckedProcedures((prev) => ({ ...prev, [proc.id]: !checked }))
                      }
                      className="mt-0.5 rounded accent-emerald-800"
                    />
                    <div>
                      <p
                        className={`text-sm font-medium ${
                          checked ? 'text-emerald-900' : 'text-slate-900'
                        }`}
                      >
                        {proc.title}
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5">{proc.detail}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <form
            onSubmit={handleFieldConditionSubmit}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Report Live Trail / Water Condition
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Syncs field road &amp; river updates directly onto Traveler destination cards.
              </p>
            </div>

            <div>
              <label
                htmlFor="guide-field-dest"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Target Destination
              </label>
              <select
                id="guide-field-dest"
                value={fieldDestId}
                onChange={(e) => setFieldDestId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900"
              >
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.upazila})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="guide-field-note"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                On-Ground Condition Report
              </label>
              <textarea
                id="guide-field-note"
                rows={3}
                value={fieldConditionNote}
                onChange={(e) => setFieldConditionNote(e.target.value)}
                placeholder="e.g. Remakri boat channel flowing smoothly; slight mist before 8:30 AM."
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900"
              />
            </div>

            <div className="flex items-center justify-between">
              {conditionUpdatedNotice ? (
                <span className="text-xs text-emerald-800 font-medium inline-flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  Live condition updated
                </span>
              ) : (
                <span />
              )}
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg cursor-pointer"
              >
                Update Field Status
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 4: EARNINGS & INSTANT bKash/Nagad WITHDRAWALS */}
      {activeTab === 'payouts' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Instant Withdrawal Form */}
            <form
              onSubmit={handleInstantWithdraw}
              className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <div>
                <p className="text-xs text-slate-500">Real-Time Withdrawable Balance</p>
                <p className="font-mono-tabular text-3xl font-semibold text-emerald-800 mt-1">
                  ৳{withdrawableBalanceBdt.toLocaleString('en-US')}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Instant disbursement to verified bKash or Nagad personal wallet.
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 space-y-3 text-xs">
                <div>
                  <span className="block font-medium text-slate-700 mb-1.5">Payout Wallet</span>
                  <div className="grid grid-cols-2 gap-2">
                    {(['bKash', 'Nagad'] as const).map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setWithdrawMethod(method)}
                        className={`py-2 px-3 rounded-lg border font-semibold cursor-pointer ${
                          withdrawMethod === method
                            ? 'bg-emerald-50 border-emerald-700 text-emerald-900'
                            : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        {method} Instant
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Registered {withdrawMethod} Number
                  </label>
                  <input
                    type="text"
                    required
                    value={withdrawAccount}
                    onChange={(e) => setWithdrawAccount(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono-tabular text-sm"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Withdrawal Amount (৳ BDT)
                  </label>
                  <input
                    type="number"
                    min={100}
                    max={Math.max(100, withdrawableBalanceBdt)}
                    required
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg font-mono-tabular text-sm font-semibold"
                  />
                </div>

                {withdrawNotice && (
                  <p className="p-2.5 bg-emerald-50 border border-emerald-700 text-emerald-900 rounded-lg font-medium">
                    {withdrawNotice}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={withdrawableBalanceBdt <= 0}
                  className="w-full py-2.5 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 disabled:bg-slate-300 rounded-lg cursor-pointer"
                >
                  Withdraw Instantly to {withdrawMethod}
                </button>
              </div>
            </form>

            {/* Ledger & Withdrawal History */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    Escrow &amp; Withdrawal Ledger
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    92% guide net settlement per completed checkpost sign-off.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="search"
                    value={payoutSearch}
                    onChange={(e) => setPayoutSearch(e.target.value)}
                    placeholder="Search ID or district..."
                    className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleExportPayoutsCsv}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg whitespace-nowrap cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 text-slate-500">
                    <tr>
                      <th className="py-2.5 pr-4 font-medium">Reference</th>
                      <th className="py-2.5 pr-4 font-medium">Details</th>
                      <th className="py-2.5 pr-4 font-medium text-right">Amount</th>
                      <th className="py-2.5 font-medium text-right">State</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {myWithdrawals.map((w) => (
                      <tr key={w.id} className="bg-emerald-50/40">
                        <td className="py-3 pr-4 font-mono-tabular font-semibold text-emerald-900">
                          {w.id}
                        </td>
                        <td className="py-3 pr-4 text-slate-700">
                          Instant Payout · {w.method} ({w.accountNumber})
                        </td>
                        <td className="py-3 pr-4 text-right font-mono-tabular font-semibold text-emerald-800">
                          -৳{w.amountBdt.toLocaleString('en-US')}
                        </td>
                        <td className="py-3 text-right font-medium text-emerald-800">
                          {w.status} ({w.timestamp})
                        </td>
                      </tr>
                    ))}
                    {myBookings
                      .filter(
                        (b) =>
                          !payoutSearch.trim() ||
                          b.id.toLowerCase().includes(payoutSearch.toLowerCase()) ||
                          b.district.toLowerCase().includes(payoutSearch.toLowerCase())
                      )
                      .map((b) => (
                        <tr key={b.id} className="hover:bg-slate-50">
                          <td className="py-3 pr-4 font-mono-tabular font-semibold text-slate-900">
                            {b.id}
                          </td>
                          <td className="py-3 pr-4 text-slate-700">
                            {b.meetupLocation} · {b.packageType}
                          </td>
                          <td className="py-3 pr-4 text-right font-mono-tabular font-semibold text-slate-900">
                            ৳{Math.round(b.rateBdt * 0.92).toLocaleString('en-US')}
                          </td>
                          <td className="py-3 text-right font-medium">
                            <span
                              className={
                                b.status === 'Completed'
                                  ? 'text-emerald-800'
                                  : b.status === 'Confirmed'
                                  ? 'text-amber-800'
                                  : 'text-slate-500'
                              }
                            >
                              {b.status === 'Completed'
                                ? 'Credited to Balance'
                                : b.status === 'Confirmed'
                                ? 'Held in Escrow'
                                : b.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: LOCAL Q&A ADVISORY DESK */}
      {activeTab === 'qa' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h3 className="font-display text-xl font-semibold text-slate-900">
              Live Traveler Questions Requiring Local Expertise
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Replies published here appear immediately in the Traveler Safety &amp; Q&amp;A feed.
            </p>
          </div>

          <div className="space-y-4">
            {communityPosts
              .filter((p) => !p.flagged)
              .map((post) => (
                <div
                  key={post.id}
                  className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3"
                >
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold text-slate-900">
                      {post.author} · {post.region}
                    </span>
                    <span className="font-mono-tabular">{post.timestamp}</span>
                  </div>
                  <p className="text-sm font-medium text-slate-900">{post.question}</p>

                  {post.replies.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-slate-200">
                      {post.replies.map((rep) => (
                        <div
                          key={rep.id}
                          className="text-xs text-slate-700 bg-white border border-slate-200 rounded-lg p-2.5"
                        >
                          <span className="font-semibold text-emerald-900">
                            {rep.author} ({rep.role}):
                          </span>{' '}
                          {rep.text}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={qaDrafts[post.id] ?? ''}
                      onChange={(e) =>
                        setQaDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                      }
                      placeholder={`Reply as ${activeGuide.name}...`}
                      className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const text = (qaDrafts[post.id] ?? '').trim();
                        if (!text) return;
                        onAddReply(post.id, text);
                        setQaDrafts((prev) => ({ ...prev, [post.id]: '' }));
                      }}
                      className="px-3 py-1.5 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg cursor-pointer"
                    >
                      Post Guide Reply
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Counter-Offer Modal */}
      {counterTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setCounterTarget(null)}
        >
          <div
            className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <p className="text-xs text-amber-800 font-medium font-mono-tabular">
                  Counter Offer · {counterTarget.id}
                </p>
                <h4 className="font-display text-lg font-semibold text-slate-900">
                  Propose Adjusted Fee to {counterTarget.travelerName}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setCounterTarget(null)}
                aria-label="Close counter modal"
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg border border-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitCounter} className="space-y-3 text-xs">
              <p className="text-slate-600">
                Traveler offered{' '}
                <span className="font-mono-tabular font-semibold text-slate-900">
                  ৳{counterTarget.offeredFeeBdt.toLocaleString('en-US')}/day
                </span>{' '}
                for {counterTarget.groupSize} travelers at {counterTarget.meetupLocation}.
              </p>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Counter Daily Fee (৳ BDT)
                </label>
                <input
                  type="number"
                  min={500}
                  step={100}
                  required
                  value={counterFeeDraft}
                  onChange={(e) => setCounterFeeDraft(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg font-mono-tabular text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Reason / Included Logistics
                </label>
                <input
                  type="text"
                  value={counterNoteDraft}
                  onChange={(e) => setCounterNoteDraft(e.target.value)}
                  placeholder="e.g. Includes extra boat fuel for Nafakhum upper trail"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCounterTarget(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white font-medium rounded-lg cursor-pointer"
                >
                  Send Counter Offer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Traveler Chat Modal */}
      {chatBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setChatBooking(null)}
        >
          <div
            className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <p className="text-xs text-slate-500 font-mono-tabular">
                  {chatBooking.id} · {chatBooking.meetupLocation}
                </p>
                <h4 className="font-display text-lg font-semibold text-slate-900">
                  Chat with {chatBooking.travelerName || 'Traveler'}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setChatBooking(null)}
                aria-label="Close chat"
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg border border-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="h-44 overflow-y-auto bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2 text-xs">
              {(
                chatMessages[chatBooking.id] ?? [
                  {
                    sender: chatBooking.travelerName || 'Traveler',
                    text: `Hello ${activeGuide.name}, confirming our pickup at ${chatBooking.meetupLocation} on ${chatBooking.tripDate}.`,
                  },
                ]
              ).map((m, idx) => (
                <div
                  key={idx}
                  className={`p-2.5 rounded-lg ${
                    m.sender === activeGuide.name
                      ? 'bg-emerald-800 text-white ml-8'
                      : 'bg-white border border-slate-200 text-slate-800 mr-8'
                  }`}
                >
                  <p className="font-semibold text-[11px] opacity-80">{m.sender}</p>
                  <p className="mt-0.5">{m.text}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendChat} className="flex items-center gap-2">
              <input
                type="text"
                value={chatDraft}
                onChange={(e) => setChatDraft(e.target.value)}
                placeholder="Write convoy / ghat timing instructions..."
                className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="p-2 bg-emerald-800 text-white rounded-lg hover:bg-emerald-900 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
