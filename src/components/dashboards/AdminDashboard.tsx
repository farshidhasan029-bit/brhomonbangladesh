import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BedDouble,
  CheckCircle2,
  ClipboardList,
  Compass,
  Download,
  LayoutDashboard,
  Plus,
  Receipt,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { Destination } from '../../data/destinations';
import {
  AdminAuditEntry,
  CommunityPost,
  GuideWithdrawal,
  OpenTravelerRequest,
  StayListing,
  TourGuide,
  TripQuoteRequest,
  WeatherAlert,
} from '../../data/bangladeshPlatformData';
import { Lang } from '../../i18n/translations';
import { SavedStayBooking } from '../StaysSection';
import { GuideBookingStatus, SavedGuideBooking } from '../GuidesSection';
import { DashboardLayout, SidebarNavItem } from './DashboardLayout';

export type AdminTab =
  | 'overview'
  | 'guides'
  | 'stays'
  | 'destinations'
  | 'safety'
  | 'bookings';

interface AdminDashboardProps {
  lang: Lang;
  destinations: Destination[];
  onUpdateDestination: (id: string, patch: Partial<Destination>) => void;
  stays: StayListing[];
  onUpdateStay: (id: string, patch: Partial<StayListing>) => void;
  onAddStay?: (stay: StayListing) => void;
  stayBookings: SavedStayBooking[];
  onUpdateStayBookingStatus: (
    id: string,
    status: 'Confirmed' | 'Checked-In' | 'Cancelled'
  ) => void;
  onAuditStayTransaction: (
    id: string,
    auditStatus: 'Pending Audit' | 'Verified TXN' | 'Flagged'
  ) => void;
  guides: TourGuide[];
  onUpdateGuide: (id: string, patch: Partial<TourGuide>) => void;
  onAddGuide: (guide: TourGuide) => void;
  guideBookings: SavedGuideBooking[];
  onUpdateGuideBookingStatus: (id: string, status: GuideBookingStatus) => void;
  openTourRequests?: OpenTravelerRequest[];
  onUpdateOpenRequestStatus?: (id: string, status: OpenTravelerRequest['status']) => void;
  guideWithdrawals?: GuideWithdrawal[];
  tripQuotes: TripQuoteRequest[];
  onUpdateQuoteStatus: (
    id: string,
    status: 'Pending Dispatch' | 'Itinerary Sent' | 'Confirmed'
  ) => void;
  weatherAlerts: WeatherAlert[];
  onPublishAlert: (alert: WeatherAlert) => void;
  onToggleUrgentBroadcast: (id: string) => void;
  onRemoveAlert: (id: string) => void;
  communityPosts: CommunityPost[];
  onModeratePost: (id: string) => void;
  onDeletePost?: (id: string) => void;
  onAddAdminReply: (postId: string, text: string) => void;
  auditLog: AdminAuditEntry[];
  actionFeedback?: { type: 'success' | 'error'; message: string } | null;
  onDismissFeedback?: () => void;
  controlledTab?: AdminTab;
  onTabChange?: (tab: AdminTab) => void;
}

export function AdminDashboard({
  lang,
  destinations,
  onUpdateDestination,
  stays,
  onUpdateStay,
  onAddStay,
  stayBookings,
  onUpdateStayBookingStatus,
  onAuditStayTransaction,
  guides,
  onUpdateGuide,
  onAddGuide,
  guideBookings,
  onUpdateGuideBookingStatus,
  openTourRequests = [],
  onUpdateOpenRequestStatus,
  guideWithdrawals = [],
  tripQuotes,
  onUpdateQuoteStatus,
  weatherAlerts,
  onPublishAlert,
  onToggleUrgentBroadcast,
  onRemoveAlert,
  communityPosts,
  onModeratePost,
  onDeletePost,
  onAddAdminReply,
  auditLog,
  actionFeedback,
  onDismissFeedback,
  controlledTab,
  onTabChange,
}: AdminDashboardProps) {
  const [internalTab, setInternalTab] = useState<AdminTab>('overview');
  const activeTab = controlledTab ?? internalTab;
  const setActiveTab = (tab: AdminTab) => {
    setInternalTab(tab);
    onTabChange?.(tab);
  };

  // Guide KYC filter & onboard drawer
  const [guideStatusFilter, setGuideStatusFilter] = useState<
    'All' | 'Active' | 'Pending Review' | 'Suspended'
  >('All');
  const [showNewGuideForm, setShowNewGuideForm] = useState(false);
  const [newGuideName, setNewGuideName] = useState('');
  const [newGuideDistrict, setNewGuideDistrict] = useState('Bandarban (Thanchi)');
  const [newGuideDestId, setNewGuideDestId] = useState(destinations[0]?.id ?? 'sajek-valley');
  const [newGuideSpecialty, setNewGuideSpecialty] = useState('');
  const [newGuidePhone, setNewGuidePhone] = useState('+880 1700-000000');
  const [newGuideRate, setNewGuideRate] = useState('1500');

  // Stay / Houseboat onboard drawer
  const [showNewStayForm, setShowNewStayForm] = useState(false);
  const [newStayName, setNewStayName] = useState('');
  const [newStayCategory, setNewStayCategory] =
    useState<StayListing['category']>('Eco-Cottage');
  const [newStayDestId, setNewStayDestId] = useState(destinations[0]?.id ?? 'sajek-valley');
  const [newStayLocation, setNewStayLocation] = useState('');
  const [newStayHost, setNewStayHost] = useState('');
  const [newStayPrice, setNewStayPrice] = useState('3500');
  const [newStayUnits, setNewStayUnits] = useState('4');
  const [newStayGenerator, setNewStayGenerator] = useState(true);
  const [newStayGeyser, setNewStayGeyser] = useState(true);

  // Destination permit/condition procedural editor
  const [editingDestId, setEditingDestId] = useState<string>(destinations[0]?.id ?? '');
  const selectedEditDest = useMemo(
    () => destinations.find((d) => d.id === editingDestId) ?? destinations[0],
    [destinations, editingDestId]
  );
  const [conditionDraft, setConditionDraft] = useState(selectedEditDest?.liveCondition ?? '');
  const [newPermitRule, setNewPermitRule] = useState('');
  const [destSavedNotice, setDestSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (selectedEditDest) {
      setConditionDraft(selectedEditDest.liveCondition);
    }
  }, [selectedEditDest?.id, selectedEditDest?.liveCondition]);

  // Weather & Emergency Advisory Broadcaster
  const [alertRegion, setAlertRegion] = useState('Sylhet & Sunamganj Haor Basin');
  const [alertSeverity, setAlertSeverity] = useState<'Advisory' | 'Watch' | 'Clear'>('Watch');
  const [alertTitle, setAlertTitle] = useState('');
  const [alertDetail, setAlertDetail] = useState('');
  const [alertUrgentBanner, setAlertUrgentBanner] = useState(true);
  const [alertNotice, setAlertNotice] = useState(false);
  const [adminReplyDrafts, setAdminReplyDrafts] = useState<Record<string, string>>({});

  // Bookings ledger filter
  const [ledgerType, setLedgerType] = useState<
    'All' | 'Stays' | 'Guides' | 'Open Leads' | 'Quotes' | 'Payouts'
  >('All');

  const openLeadsCount = openTourRequests.filter((r) => r.status === 'Open').length;
  const activeNegotiationsCount = guideBookings.filter(
    (g) =>
      g.status === 'Requested' ||
      g.status === 'Countered' ||
      g.status === 'Guide Proposal' ||
      g.status === 'Traveler Countered'
  ).length;

  const pendingGuideCount = guides.filter(
    (g) => g.status === 'Pending Review' || !g.touristPoliceCleared
  ).length;
  const unapprovedStayCount = stays.filter((s) => !s.approved).length;
  const pendingQuotesCount = tripQuotes.filter((q) => q.status === 'Pending Dispatch').length;
  const pendingMfsAudits = stayBookings.filter((b) => b.auditStatus === 'Pending Audit').length;
  const pendingProceduresTotal =
    pendingGuideCount + unapprovedStayCount + pendingQuotesCount + pendingMfsAudits;

  const totalOrdersCount =
    stayBookings.length + guideBookings.length + tripQuotes.length + openTourRequests.length;
  const verifiedGuidesCount = guides.filter(
    (g) => g.status === 'Active' && g.nidVerified && g.touristPoliceCleared
  ).length;
  const registeredStaysCount = stays.filter((s) => s.approved).length;

  const grossLedgerBdt =
    stayBookings
      .filter((b) => b.status !== 'Cancelled')
      .reduce((sum, b) => sum + b.totalBdt, 0) +
    guideBookings
      .filter((g) => g.status !== 'Declined')
      .reduce((sum, g) => sum + (g.counterFeeBdt ?? g.rateBdt), 0) +
    tripQuotes.reduce((sum, q) => sum + q.totalBdt, 0);

  const totalWithdrawalsBdt = guideWithdrawals.reduce((sum, w) => sum + w.amountBdt, 0);

  const navItems: SidebarNavItem[] = [
    { id: 'overview', label: 'Operations Overview', icon: LayoutDashboard },
    {
      id: 'guides',
      label: 'Guide KYC & Clearances',
      icon: UserCheck,
      count: pendingGuideCount,
    },
    {
      id: 'stays',
      label: 'Stays & Boat Compliance',
      icon: BedDouble,
      count: stays.length,
    },
    {
      id: 'destinations',
      label: 'Permits & Conditions',
      icon: Compass,
      count: destinations.length,
    },
    {
      id: 'safety',
      label: 'Emergency Broadcast & Q&A',
      icon: ShieldAlert,
      count: weatherAlerts.length,
    },
    {
      id: 'bookings',
      label: 'Booking Audits & Ledger',
      icon: Receipt,
      count:
        stayBookings.length +
        guideBookings.length +
        tripQuotes.length +
        openTourRequests.length +
        guideWithdrawals.length,
    },
  ];

  const handleOnboardGuide = (e: React.FormEvent) => {
    e.preventDefault();
    if (newGuideName.trim().length < 2 || newGuideSpecialty.trim().length < 2) return;
    const baseRate = Math.max(800, Number(newGuideRate) || 1500);
    const numSuffix = Math.floor(1000 + Math.random() * 8999);
    const safePhone =
      newGuidePhone.trim().length >= 6 ? newGuidePhone.trim() : '+880 1700-000000';
    onAddGuide({
      id: `guide-${Date.now()}`,
      name: newGuideName.trim(),
      nameBn: newGuideName.trim(),
      district: newGuideDistrict.trim() || 'Bandarban (Thanchi)',
      destinationId: newGuideDestId || destinations[0]?.id || 'sajek-valley',
      specialty: newGuideSpecialty.trim(),
      languages: ['Bangla', 'English'],
      nidVerified: true,
      nidNumber: `NID-1992${numSuffix}41`,
      touristPoliceCleared: false,
      policeClearanceId: `TPC-BD-${numSuffix}-P`,
      indigenousResidentBadge: 'Verified Local Resident',
      communityCert: 'District Tourism Board Applicant',
      dailyRateBdt: baseRate,
      packageRateBdt: baseRate * 4,
      packageLabel: 'Guide + Local 4x4 / Boat Coordination',
      rating: 4.8,
      tripsCompleted: 0,
      phone: safePhone,
      availableThisWeek: true,
      status: 'Pending Review',
    });
    setNewGuideName('');
    setNewGuideSpecialty('');
    setShowNewGuideForm(false);
  };

  const handleCreateStay = (e: React.FormEvent) => {
    e.preventDefault();
    if (newStayName.trim().length < 2 || newStayLocation.trim().length < 2 || !onAddStay) {
      return;
    }
    const price = Math.max(500, Number(newStayPrice) || 3500);
    const units = Math.max(1, Number(newStayUnits) || 4);
    onAddStay({
      id: `stay-${Date.now()}`,
      name: newStayName.trim(),
      nameBn: newStayName.trim(),
      category: newStayCategory,
      destinationId: newStayDestId || destinations[0]?.id || 'sajek-valley',
      locationLabel: newStayLocation.trim(),
      pricePerNightBdt: price,
      advancePercent: 35,
      generatorBackup: newStayGenerator,
      hotWaterGeyser: newStayGeyser,
      coupleFamilyFriendly: true,
      indigenousMealPackage: true,
      mealHighlight: 'Regional seasonal platter & traditional breakfast included',
      roomsAvailable: units,
      hostName: newStayHost.trim() || 'Verified Local Host',
      acceptedMethods: ['bKash', 'Nagad', 'SSLCommerz'],
      approved: true,
    });
    setNewStayName('');
    setNewStayLocation('');
    setNewStayHost('');
    setShowNewStayForm(false);
  };

  const flashDestNotice = (msg: string) => {
    setDestSavedNotice(msg);
    window.setTimeout(() => {
      setDestSavedNotice((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const handleSaveDestinationCondition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEditDest || conditionDraft.trim().length < 2) return;
    onUpdateDestination(selectedEditDest.id, { liveCondition: conditionDraft.trim() });
    flashDestNotice('Condition published to Traveler Discovery & Modal');
  };

  const handleAddPermitRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !selectedEditDest ||
      newPermitRule.trim().length < 2 ||
      selectedEditDest.permitRules.length >= 12
    ) {
      return;
    }
    onUpdateDestination(selectedEditDest.id, {
      permitRules: [...selectedEditDest.permitRules, newPermitRule.trim()],
    });
    setNewPermitRule('');
    flashDestNotice('Permit rule added and synced live');
  };

  const handlePublishBulletin = (e: React.FormEvent) => {
    e.preventDefault();
    if (alertTitle.trim().length < 2 || alertDetail.trim().length < 2) return;
    onPublishAlert({
      id: `bmd-${Date.now()}`,
      region: alertRegion,
      severity: alertSeverity,
      title: alertTitle.trim(),
      issuedBy: 'BhromonBangladesh Admin Safety Operations',
      detail: alertDetail.trim(),
      updatedAt: 'Just now',
      isUrgentBroadcast: alertUrgentBanner,
    });
    setAlertTitle('');
    setAlertDetail('');
    setAlertNotice(true);
    window.setTimeout(() => setAlertNotice(false), 2500);
  };

  const handleExportBookingsCsv = () => {
    const lines = [
      ['Stream', 'ID', 'Party / Property', 'Details', 'Total BDT', 'Status'].join(','),
      ...stayBookings.map((b) =>
        [
          'Stay Booking',
          b.id,
          `"${b.stayName}"`,
          `${b.checkInDate} (${b.nights}N · ${b.auditStatus})`,
          b.totalBdt,
          b.status,
        ].join(',')
      ),
      ...guideBookings.map((g) =>
        [
          'Guide Booking',
          g.id,
          `"${g.guideName}"`,
          `"${g.district}"`,
          g.counterFeeBdt ?? g.rateBdt,
          g.status,
        ].join(',')
      ),
      ...openTourRequests.map((r) =>
        [
          'Open Lead',
          r.id,
          `"${r.travelerAlias}"`,
          `"${r.destinationName} (${r.district})"`,
          r.budgetDailyBdt,
          r.status,
        ].join(',')
      ),
      ...tripQuotes.map((q) =>
        [
          'Trip Quote',
          q.id,
          `"${q.fullName}"`,
          `"${q.destinations.join(' + ')}"`,
          q.totalBdt,
          q.status,
        ].join(',')
      ),
      ...guideWithdrawals.map((w) =>
        [
          'Guide Payout',
          w.id,
          `"${w.guideId}"`,
          `"${w.method} (${w.accountNumber})"`,
          w.amountBdt,
          w.status,
        ].join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'BhromonBangladesh-Operations-Ledger.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const currentTabLabel = navItems.find((i) => i.id === activeTab)?.label ?? 'Operations Overview';

  return (
    <DashboardLayout
      roleTitle={lang === 'bn' ? 'অ্যাডমিন অপারেশনস ড্যাশবোর্ড' : 'Admin Operations Dashboard'}
      roleSubtitle="Central Compliance & Procedures"
      breadcrumbCurrent={currentTabLabel}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={(id) => setActiveTab(id as AdminTab)}
      sidebarFooter={
        <div className="space-y-1.5">
          <p className="font-semibold text-slate-900">Procedure Queue</p>
          <p>
            Pending Reviews:{' '}
            <span className="font-mono-tabular font-semibold text-amber-800">
              {pendingProceduresTotal}
            </span>
          </p>
          <p>
            Active Stays &amp; Fleet:{' '}
            <span className="font-mono-tabular font-semibold text-slate-900">
              {stays.filter((s) => s.approved).length}/{stays.length}
            </span>
          </p>
        </div>
      }
      headerActions={
        <button
          type="button"
          onClick={() => setActiveTab('guides')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Pending Clearances ({pendingGuideCount})</span>
        </button>
      }
    >
      {actionFeedback && (
        <div
          role={actionFeedback.type === 'error' ? 'alert' : 'status'}
          className={`mb-5 px-4 py-3 rounded-xl border text-xs font-medium flex items-center justify-between gap-3 ${
            actionFeedback.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-900'
              : 'bg-emerald-50 border-emerald-700 text-emerald-950'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {actionFeedback.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-red-700 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-800 shrink-0" aria-hidden="true" />
            )}
            <span>{actionFeedback.message}</span>
          </span>
          {onDismissFeedback && (
            <button
              type="button"
              onClick={onDismissFeedback}
              aria-label="Dismiss notice"
              className="text-slate-500 hover:text-slate-900 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* TAB 1: OPERATIONS OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* 4-Column Platform KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs text-slate-500">Active Orders &amp; Leads</p>
              <p className="font-mono-tabular text-2xl font-semibold text-slate-900 mt-1">
                {totalOrdersCount.toLocaleString('en-US')}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                {stayBookings.length} stays · {guideBookings.length} guides · {tripQuotes.length} quotes
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs text-slate-500">Verified Guides</p>
              <p className="font-mono-tabular text-2xl font-semibold text-emerald-800 mt-1">
                {verifiedGuidesCount} / {guides.length}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                {pendingGuideCount} pending KYC clearance
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs text-slate-500">Registered Stays</p>
              <p className="font-mono-tabular text-2xl font-semibold text-slate-900 mt-1">
                {registeredStaysCount} / {stays.length}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">Eco-cottages, boats &amp; homestays</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs text-slate-500">Total Platform Volume</p>
              <p className="font-mono-tabular text-2xl font-semibold text-emerald-800 mt-1">
                ৳{grossLedgerBdt.toLocaleString('en-US')}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                {pendingMfsAudits} MFS audit(s) · ৳{totalWithdrawalsBdt.toLocaleString('en-US')} settled
              </p>
            </div>
          </div>

          {/* Pending Procedural Action Queue + Audit Log */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Procedural Action Queue
                </h3>
                <span className="text-xs font-mono-tabular text-slate-500">
                  All platform workflows
                </span>
              </div>

              <div className="divide-y divide-slate-200 text-xs">
                <div className="py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-slate-900 text-sm">
                      Guide NID &amp; Tourist Police Clearances
                    </p>
                    <p className="text-slate-600 mt-0.5">
                      {pendingGuideCount} guide(s) awaiting Tourist Police or KYC activation.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('guides')}
                    className="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white font-medium rounded-lg shrink-0 whitespace-nowrap cursor-pointer"
                  >
                    Review Guides
                  </button>
                </div>

                <div className="py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-slate-900 text-sm">
                      MFS Audits, Open Leads &amp; Guide Fare Negotiations
                    </p>
                    <p className="text-slate-600 mt-0.5">
                      {pendingMfsAudits} MFS TXN pending · {openLeadsCount} open lead(s) ·{' '}
                      {activeNegotiationsCount} active bid(s) · {pendingQuotesCount} quote(s).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('bookings')}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium rounded-lg shrink-0 whitespace-nowrap cursor-pointer"
                  >
                    Open Ledger
                  </button>
                </div>

                <div className="py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-slate-900 text-sm">
                      Destination Permits, Convoy Slots &amp; Trail Conditions
                    </p>
                    <p className="text-slate-600 mt-0.5">
                      Manage live water depth, crowd meters, and checkpoint rules across{' '}
                      {destinations.length} spots.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('destinations')}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium rounded-lg shrink-0 whitespace-nowrap cursor-pointer"
                  >
                    Manage Permits
                  </button>
                </div>

                <div className="py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-slate-900 text-sm">
                      Eco-Cottage, Homestay &amp; Houseboat Compliance
                    </p>
                    <p className="text-slate-600 mt-0.5">
                      {unapprovedStayCount} property/vessel flagged for audit ·{' '}
                      {stayBookings.length} active guest booking(s).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('stays')}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium rounded-lg shrink-0 whitespace-nowrap cursor-pointer"
                  >
                    Inspect Stays
                  </button>
                </div>

                <div className="py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-slate-900 text-sm">
                      Emergency Weather Alerts &amp; Q&amp;A Moderation
                    </p>
                    <p className="text-slate-600 mt-0.5">
                      {weatherAlerts.filter((a) => a.isUrgentBroadcast).length} urgent top banner(s) active ·{' '}
                      {communityPosts.length} community thread(s).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('safety')}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium rounded-lg shrink-0 whitespace-nowrap cursor-pointer"
                  >
                    Safety Desk
                  </button>
                </div>
              </div>
            </div>

            {/* Session Procedural Audit Trail */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h3 className="font-display text-lg font-semibold text-slate-900 flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-emerald-800" aria-hidden="true" />
                <span>Procedural Audit Log</span>
              </h3>
              {auditLog.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center bg-slate-50 border border-slate-200 rounded-lg">
                  Administrative approvals, permit updates, and moderation actions will be logged
                  here during this session.
                </p>
              ) : (
                <div className="divide-y divide-slate-200 text-xs max-h-72 overflow-y-auto">
                  {auditLog.map((entry) => (
                    <div key={entry.id} className="py-2.5 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-slate-900">{entry.action}</span>
                        <span className="font-mono-tabular text-[11px] text-slate-500 shrink-0">
                          {entry.timestamp}
                        </span>
                      </div>
                      <p className="text-slate-600">
                        {entry.target} · By {entry.actor}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: GUIDE VERIFICATION & KYC */}
      {activeTab === 'guides' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-xl font-semibold text-slate-900">
                  Tour Guide KYC, NID &amp; Tourist Police Clearances
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Only guides with Active status and verified clearance appear in the Traveler
                  Marketplace.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {(['All', 'Active', 'Pending Review', 'Suspended'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setGuideStatusFilter(st)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                        guideStatusFilter === st
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setShowNewGuideForm((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Onboard Guide</span>
                </button>
              </div>
            </div>

            {showNewGuideForm && (
              <form
                onSubmit={handleOnboardGuide}
                className="p-4 bg-slate-50 border border-slate-200 rounded-xl grid grid-cols-1 sm:grid-cols-6 gap-3 items-end"
              >
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={newGuideName}
                    onChange={(e) => setNewGuideName(e.target.value)}
                    placeholder="e.g. Mong Sing Marma"
                    required
                    minLength={2}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Destination Hub
                  </label>
                  <select
                    value={newGuideDestId}
                    onChange={(e) => setNewGuideDestId(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                  >
                    {destinations.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    District
                  </label>
                  <input
                    type="text"
                    value={newGuideDistrict}
                    onChange={(e) => setNewGuideDistrict(e.target.value)}
                    required
                    minLength={2}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    Specialty
                  </label>
                  <input
                    type="text"
                    value={newGuideSpecialty}
                    onChange={(e) => setNewGuideSpecialty(e.target.value)}
                    placeholder="Trail & boat logistics"
                    required
                    minLength={2}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Phone
                    </label>
                    <input
                      type="text"
                      value={newGuidePhone}
                      onChange={(e) => setNewGuidePhone(e.target.value)}
                      required
                      minLength={6}
                      className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Rate (৳)
                    </label>
                    <input
                      type="number"
                      min={500}
                      max={50000}
                      value={newGuideRate}
                      onChange={(e) => setNewGuideRate(e.target.value)}
                      className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono-tabular"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-3 py-2 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Save Applicant
                </button>
              </form>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2.5 pr-4 font-medium">Guide &amp; District</th>
                    <th className="py-2.5 pr-4 font-medium">National ID (NID)</th>
                    <th className="py-2.5 pr-4 font-medium">Police Clearance</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Daily Rate</th>
                    <th className="py-2.5 pr-4 font-medium">Status</th>
                    <th className="py-2.5 font-medium text-right">KYC Approval Pipeline</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  {guides
                    .filter(
                      (g) => guideStatusFilter === 'All' || g.status === guideStatusFilter
                    )
                    .map((g) => (
                      <tr key={g.id} className="hover:bg-slate-50">
                        <td className="py-3 pr-4">
                          <p className="font-semibold text-slate-900">{g.name}</p>
                          <p className="text-[11px] text-slate-500">
                            {g.district} · {g.phone}
                          </p>
                        </td>
                        <td className="py-3 pr-4">
                          <p className="font-mono-tabular text-[11px] text-slate-700">
                            {g.nidNumber}
                          </p>
                          <button
                            type="button"
                            onClick={() => onUpdateGuide(g.id, { nidVerified: !g.nidVerified })}
                            className={`font-medium cursor-pointer underline-offset-2 hover:underline ${
                              g.nidVerified ? 'text-emerald-800' : 'text-amber-800'
                            }`}
                          >
                            {g.nidVerified ? 'NID Verified' : 'Verify NID'}
                          </button>
                        </td>
                        <td className="py-3 pr-4">
                          <p className="font-mono-tabular text-[11px] text-slate-700">
                            {g.policeClearanceId}
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateGuide(g.id, {
                                touristPoliceCleared: !g.touristPoliceCleared,
                              })
                            }
                            className={`font-medium cursor-pointer underline-offset-2 hover:underline ${
                              g.touristPoliceCleared ? 'text-emerald-800' : 'text-amber-800'
                            }`}
                          >
                            {g.touristPoliceCleared ? 'Cleared' : 'Mark Cleared'}
                          </button>
                        </td>
                        <td className="py-3 pr-4 text-right font-mono-tabular">
                          ৳{g.dailyRateBdt.toLocaleString('en-US')}
                        </td>
                        <td className="py-3 pr-4 font-medium">
                          <span
                            className={
                              g.status === 'Active'
                                ? 'text-emerald-800'
                                : g.status === 'Suspended'
                                ? 'text-red-700'
                                : 'text-amber-800'
                            }
                          >
                            {g.status}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {g.status !== 'Active' ? (
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateGuide(g.id, {
                                    status: 'Active',
                                    nidVerified: true,
                                    touristPoliceCleared: true,
                                    availableThisWeek: true,
                                  })
                                }
                                className="px-2.5 py-1 bg-emerald-800 hover:bg-emerald-900 text-white rounded-md cursor-pointer whitespace-nowrap"
                              >
                                Approve Credentials
                              </button>
                            ) : null}
                            {g.status !== 'Suspended' && (
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateGuide(g.id, {
                                    status: 'Suspended',
                                    availableThisWeek: false,
                                  })
                                }
                                className="px-2.5 py-1 bg-white border border-slate-200 hover:bg-red-50 text-red-700 rounded-md cursor-pointer"
                              >
                                Reject
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: STAYS & HOUSEBOAT COMPLIANCE */}
      {activeTab === 'stays' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-xl font-semibold text-slate-900">
                  Stay, Eco-Cottage &amp; Houseboat Inventory Compliance
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Audit generator backups, hot-water facilities, available room/cabin units, and
                  listing approval.
                </p>
              </div>
              {onAddStay && (
                <button
                  type="button"
                  onClick={() => setShowNewStayForm((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Stay / Boat</span>
                </button>
              )}
            </div>

            {showNewStayForm && onAddStay && (
              <form
                onSubmit={handleCreateStay}
                className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3 items-end">
                  <div className="lg:col-span-2">
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Property / Vessel Name
                    </label>
                    <input
                      type="text"
                      value={newStayName}
                      onChange={(e) => setNewStayName(e.target.value)}
                      placeholder="e.g. Nilgiri Cloud Eco Cottage"
                      required
                      minLength={2}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Category
                    </label>
                    <select
                      value={newStayCategory}
                      onChange={(e) =>
                        setNewStayCategory(e.target.value as StayListing['category'])
                      }
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                    >
                      <option value="Eco-Cottage">Eco-Cottage</option>
                      <option value="Indigenous Homestay">Indigenous Homestay</option>
                      <option value="Houseboat">Houseboat</option>
                      <option value="Resort & Hotel">Resort &amp; Hotel</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Destination
                    </label>
                    <select
                      value={newStayDestId}
                      onChange={(e) => setNewStayDestId(e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                    >
                      {destinations.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Location Label
                    </label>
                    <input
                      type="text"
                      value={newStayLocation}
                      onChange={(e) => setNewStayLocation(e.target.value)}
                      placeholder="Ruilui Para · Rangamati"
                      required
                      minLength={2}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Host Name
                    </label>
                    <input
                      type="text"
                      value={newStayHost}
                      onChange={(e) => setNewStayHost(e.target.value)}
                      placeholder="e.g. Lalmohan Tripura"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <label className="inline-flex items-center gap-1.5 text-slate-700">
                      <span>Nightly Rate (৳):</span>
                      <input
                        type="number"
                        min={500}
                        value={newStayPrice}
                        onChange={(e) => setNewStayPrice(e.target.value)}
                        className="w-24 px-2 py-1 bg-white border border-slate-200 rounded-lg font-mono-tabular"
                      />
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-slate-700">
                      <span>Units:</span>
                      <input
                        type="number"
                        min={1}
                        max={50}
                        value={newStayUnits}
                        onChange={(e) => setNewStayUnits(e.target.value)}
                        className="w-16 px-2 py-1 bg-white border border-slate-200 rounded-lg font-mono-tabular"
                      />
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newStayGenerator}
                        onChange={(e) => setNewStayGenerator(e.target.checked)}
                        className="rounded accent-emerald-800"
                      />
                      <span>24h Backup Power</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newStayGeyser}
                        onChange={(e) => setNewStayGeyser(e.target.checked)}
                        className="rounded accent-emerald-800"
                      />
                      <span>Hot Water Geyser</span>
                    </label>
                  </div>
                  <button
                    type="submit"
                    className="px-3.5 py-2 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Publish Stay Listing
                  </button>
                </div>
              </form>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2.5 pr-4 font-medium">Property / Vessel</th>
                    <th className="py-2.5 pr-4 font-medium">Host &amp; Specs</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Nightly Rate</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Units</th>
                    <th className="py-2.5 pr-4 font-medium">Compliance</th>
                    <th className="py-2.5 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  {stays.map((stay) => (
                    <tr key={stay.id} className="hover:bg-slate-50">
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-slate-900">{stay.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {stay.category} · {stay.locationLabel}
                        </p>
                      </td>
                      <td className="py-3 pr-4 text-[11px] text-slate-600">
                        <p>Host: {stay.hostName}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateStay(stay.id, { generatorBackup: !stay.generatorBackup })
                            }
                            className={`underline-offset-2 hover:underline cursor-pointer ${
                              stay.generatorBackup ? 'text-emerald-800 font-medium' : 'text-slate-500'
                            }`}
                          >
                            {stay.generatorBackup ? '24h Power' : 'Limited Power'}
                          </button>
                          <span>·</span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateStay(stay.id, { hotWaterGeyser: !stay.hotWaterGeyser })
                            }
                            className={`underline-offset-2 hover:underline cursor-pointer ${
                              stay.hotWaterGeyser ? 'text-emerald-800 font-medium' : 'text-slate-500'
                            }`}
                          >
                            {stay.hotWaterGeyser ? 'Geyser' : 'No Geyser'}
                          </button>
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-right font-mono-tabular font-semibold text-slate-900">
                        ৳{stay.pricePerNightBdt.toLocaleString('en-US')}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono-tabular">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateStay(stay.id, {
                                roomsAvailable: Math.max(0, stay.roomsAvailable - 1),
                              })
                            }
                            className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                          >
                            -
                          </button>
                          <span className="w-5 text-center">{stay.roomsAvailable}</span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateStay(stay.id, { roomsAvailable: stay.roomsAvailable + 1 })
                            }
                            className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="py-3 pr-4 font-medium">
                        <span className={stay.approved ? 'text-emerald-800' : 'text-amber-800'}>
                          {stay.approved ? 'Approved' : 'Audit Hold'}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onUpdateStay(stay.id, { approved: !stay.approved })}
                          className={`px-2.5 py-1 rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                            stay.approved
                              ? 'bg-white border border-slate-200 hover:bg-amber-50 text-amber-900'
                              : 'bg-emerald-800 hover:bg-emerald-900 text-white'
                          }`}
                        >
                          {stay.approved ? 'Hold for Audit' : 'Approve Listing'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: DESTINATIONS, PERMITS & LIVE CONDITIONS */}
      {activeTab === 'destinations' && selectedEditDest && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-4 space-y-2">
            <h3 className="font-display text-base font-semibold text-slate-900 px-2 pt-1">
              Select Destination ({destinations.length})
            </h3>
            <div className="divide-y divide-slate-100">
              {destinations.map((d) => {
                const active = d.id === selectedEditDest.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setEditingDestId(d.id);
                      setConditionDraft(d.liveCondition);
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-xs transition-colors cursor-pointer ${
                      active
                        ? 'bg-emerald-50 text-emerald-950 font-semibold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <p className="truncate">{d.name}</p>
                    <p className="text-[11px] text-slate-500 font-normal">
                      {d.division} · {d.upazila} · Crowd: {d.crowdMeter}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <p className="text-xs text-slate-500">
                  {selectedEditDest.division} → {selectedEditDest.district} →{' '}
                  {selectedEditDest.upazila}
                </p>
                <h3 className="font-display text-2xl font-semibold text-slate-900 mt-0.5">
                  {selectedEditDest.name}
                </h3>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <label htmlFor="admin-crowd-select" className="text-slate-500 font-medium">
                  Crowd Meter:
                </label>
                <select
                  id="admin-crowd-select"
                  value={selectedEditDest.crowdMeter}
                  onChange={(e) => {
                    onUpdateDestination(selectedEditDest.id, {
                      crowdMeter: e.target.value as 'Low' | 'Moderate' | 'Peak Season',
                    });
                    flashDestNotice('Crowd meter updated across platform');
                  }}
                  className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-900"
                >
                  <option value="Low">Low</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Peak Season">Peak Season</option>
                </select>
              </div>
            </div>

            <form onSubmit={handleSaveDestinationCondition} className="space-y-3">
              <label
                htmlFor="admin-live-condition"
                className="block text-xs font-semibold text-slate-800"
              >
                Live Water Level, Road &amp; Trail Condition Flag
              </label>
              <textarea
                id="admin-live-condition"
                rows={2}
                minLength={2}
                maxLength={400}
                value={conditionDraft}
                onChange={(e) => setConditionDraft(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900"
              />
              <div className="flex items-center justify-between">
                {destSavedNotice ? (
                  <span className="text-xs text-emerald-800 font-medium inline-flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" />
                    {destSavedNotice}
                  </span>
                ) : (
                  <span className="text-[11px] text-slate-500">
                    Syncs live to Traveler Discovery, Atlas &amp; Destination Modal
                  </span>
                )}
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Update Condition Flag
                </button>
              </div>
            </form>

            <div className="pt-4 border-t border-slate-200 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-semibold text-slate-800">
                  Checkpoint Permits, Army Convoy Timings &amp; Forest Rules
                </h4>
                <span className="text-[11px] text-slate-500 font-mono-tabular">
                  {selectedEditDest.permitRules.length}/12 active (min 1)
                </span>
              </div>
              <ul className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-slate-50">
                {selectedEditDest.permitRules.map((rule, idx) => (
                  <li
                    key={idx}
                    className="p-3 flex items-center justify-between gap-3 text-xs text-slate-800"
                  >
                    <span>{rule}</span>
                    <button
                      type="button"
                      disabled={selectedEditDest.permitRules.length <= 1}
                      onClick={() => {
                        if (selectedEditDest.permitRules.length <= 1) return;
                        onUpdateDestination(selectedEditDest.id, {
                          permitRules: selectedEditDest.permitRules.filter((_, i) => i !== idx),
                        });
                        flashDestNotice('Permit rule removed');
                      }}
                      aria-label="Remove permit rule"
                      title={
                        selectedEditDest.permitRules.length <= 1
                          ? 'At least 1 checkpoint rule is required'
                          : 'Remove permit rule'
                      }
                      className="text-slate-400 hover:text-red-700 disabled:opacity-30 disabled:cursor-not-allowed shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>

              <form onSubmit={handleAddPermitRule} className="flex items-center gap-2">
                <input
                  type="text"
                  value={newPermitRule}
                  onChange={(e) => setNewPermitRule(e.target.value)}
                  maxLength={240}
                  disabled={selectedEditDest.permitRules.length >= 12}
                  placeholder="Add new army checkpoint or forest permit guideline..."
                  className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs disabled:bg-slate-100"
                />
                <button
                  type="submit"
                  disabled={
                    selectedEditDest.permitRules.length >= 12 || newPermitRule.trim().length < 2
                  }
                  className="px-3.5 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Add Rule
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: SAFETY BULLETINS & Q&A MODERATION */}
      {activeTab === 'safety' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Emergency Advisory Broadcaster
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Publish urgent cyclone, flash flood, or landslide notices. Urgent broadcasts appear
                immediately as a live top banner across the entire web application.
              </p>
            </div>

            <form onSubmit={handlePublishBulletin} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={alertRegion}
                  onChange={(e) => setAlertRegion(e.target.value)}
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                >
                  <option value="Sylhet & Sunamganj Haor Basin">Sylhet &amp; Sunamganj</option>
                  <option value="Chittagong Hill Tracts (Bandarban & Rangamati)">
                    Chittagong Hill Tracts
                  </option>
                  <option value="Bay of Bengal Coast & Saint Martin’s">
                    Bay of Bengal Coast
                  </option>
                  <option value="Barishal & Kuakata Coastal Belt">
                    Barishal &amp; Kuakata Coast
                  </option>
                  <option value="Sundarbans Mangrove Delta">Sundarbans Delta</option>
                </select>
                <select
                  value={alertSeverity}
                  onChange={(e) =>
                    setAlertSeverity(e.target.value as 'Advisory' | 'Watch' | 'Clear')
                  }
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                >
                  <option value="Watch">Watch (Urgent Alert)</option>
                  <option value="Advisory">Advisory</option>
                  <option value="Clear">Clear / Normal</option>
                </select>
              </div>
              <input
                type="text"
                value={alertTitle}
                onChange={(e) => setAlertTitle(e.target.value)}
                required
                minLength={2}
                maxLength={180}
                placeholder="Urgent headline (e.g. Dim Pahar Landslide Closure / Flash Flood Watch)"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
              />
              <textarea
                rows={2}
                value={alertDetail}
                onChange={(e) => setAlertDetail(e.target.value)}
                required
                minLength={2}
                maxLength={600}
                placeholder="Actionable traveler & boatman safety instructions..."
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
              />
              <label className="flex items-center gap-2 text-xs font-medium text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={alertUrgentBanner}
                  onChange={(e) => setAlertUrgentBanner(e.target.checked)}
                  className="rounded accent-red-700"
                />
                <span>Broadcast immediately as live top emergency banner across the entire webapp</span>
              </label>
              <div className="flex items-center justify-between pt-1">
                {alertNotice ? (
                  <span className="text-xs text-emerald-800 font-medium">
                    Advisory broadcast live
                  </span>
                ) : (
                  <span />
                )}
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-red-700 hover:bg-red-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Broadcast Safety Advisory
                </button>
              </div>
            </form>

            <div className="pt-3 border-t border-slate-200 space-y-2.5">
              <p className="text-xs font-semibold text-slate-800">Active Advisories &amp; Live Banners</p>
              {weatherAlerts.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center bg-slate-50 border border-slate-200 rounded-xl">
                  No active weather bulletins. Use the broadcaster above to issue an advisory.
                </p>
              ) : (
                weatherAlerts.map((a) => (
                  <div
                    key={a.id}
                    className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-start justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">
                        [{a.severity}] {a.title}
                      </p>
                      <p className="text-slate-600 mt-0.5">
                        {a.region}
                        {a.isUrgentBroadcast ? ' · LIVE TOP BANNER ACTIVE' : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleUrgentBroadcast(a.id)}
                        className={`px-2 py-1 rounded text-[11px] font-medium whitespace-nowrap cursor-pointer ${
                          a.isUrgentBroadcast
                            ? 'bg-red-700 text-white'
                            : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {a.isUrgentBroadcast ? 'Stop Banner' : 'Pin Top Banner'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveAlert(a.id)}
                        aria-label="Archive bulletin"
                        className="text-slate-400 hover:text-red-700 shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Community Q&amp;A Feed Moderation
            </h3>
            <div className="space-y-4">
              {communityPosts.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center bg-slate-50 border border-slate-200 rounded-xl">
                  No community Q&amp;A posts in queue.
                </p>
              ) : (
                communityPosts.map((post) => (
                  <div
                    key={post.id}
                    className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-slate-500">
                        {post.author} · {post.region} · {post.timestamp}
                      </span>
                      <div className="inline-flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onModeratePost(post.id)}
                          className={`px-2.5 py-1 rounded-md font-medium whitespace-nowrap cursor-pointer ${
                            post.flagged
                              ? 'bg-emerald-800 text-white'
                              : 'bg-white border border-slate-200 text-amber-800 hover:bg-amber-50'
                          }`}
                        >
                          {post.flagged ? 'Restore Post' : 'Hide Post'}
                        </button>
                        {onDeletePost && (
                          <button
                            type="button"
                            onClick={() => onDeletePost(post.id)}
                            aria-label="Delete community post"
                            className="p-1.5 text-slate-400 hover:text-red-700 rounded cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p
                      className={`font-medium ${
                        post.flagged ? 'line-through text-slate-400' : 'text-slate-900'
                      }`}
                    >
                      {post.question}
                    </p>
                    {post.replies.length > 0 && (
                      <div className="pl-3 border-l-2 border-slate-200 space-y-1.5">
                        {post.replies.map((rep) => (
                          <div key={rep.id} className="text-[11px] text-slate-700">
                            <span className="font-semibold text-slate-900">{rep.author}</span>{' '}
                            <span className="text-emerald-800">({rep.role})</span>: {rep.text}
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={adminReplyDrafts[post.id] ?? ''}
                        onChange={(e) =>
                          setAdminReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                        }
                        placeholder="Issue official BhromonBangladesh Safety Desk response..."
                        className="flex-1 px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const text = (adminReplyDrafts[post.id] ?? '').trim();
                          if (!text) return;
                          onAddAdminReply(post.id, text);
                          setAdminReplyDrafts((prev) => ({ ...prev, [post.id]: '' }));
                        }}
                        className="px-2.5 py-1.5 bg-slate-800 text-white rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Official Reply
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: ALL BOOKINGS, MFS AUDITS, PAYOUTS & QUOTES LEDGER */}
      {activeTab === 'bookings' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-xl font-semibold text-slate-900">
                Unified Bookings, MFS Audits, Payouts &amp; Quotes Ledger
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Verify bKash/Nagad stay transactions, settle guide escrows, moderate open leads,
                audit partner payouts, and dispatch custom itineraries.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {(['All', 'Stays', 'Guides', 'Open Leads', 'Quotes', 'Payouts'] as const).map(
                  (t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setLedgerType(t)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                        ledgerType === t
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {t}
                    </button>
                  )
                )}
              </div>
              <button
                type="button"
                onClick={handleExportBookingsCsv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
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
                  <th className="py-2.5 pr-4 font-medium">Stream</th>
                  <th className="py-2.5 pr-4 font-medium">Traveler / Property</th>
                  <th className="py-2.5 pr-4 font-medium text-right">Amount (BDT)</th>
                  <th className="py-2.5 pr-4 font-medium">Status</th>
                  <th className="py-2.5 font-medium text-right">Admin Procedure</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700">
                {(ledgerType === 'All' || ledgerType === 'Stays') &&
                  stayBookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50">
                      <td className="py-3 pr-4">
                        <p className="font-mono-tabular font-semibold text-slate-900">{b.id}</p>
                        <p className="font-mono-tabular text-[11px] text-slate-500">
                          {b.transactionId}
                        </p>
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-slate-800">{b.paymentMethod} MFS</p>
                        <p className="font-mono-tabular text-[11px] text-slate-500">
                          {b.walletMasked}
                        </p>
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-slate-900">{b.stayName}</p>
                        <p className="text-[11px] text-slate-500">
                          {b.checkInDate} · {b.nights}N · Adv ৳
                          {b.advancePaidBdt.toLocaleString('en-US')}
                        </p>
                      </td>
                      <td className="py-3 pr-4 text-right font-mono-tabular">
                        ৳{b.totalBdt.toLocaleString('en-US')}
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-slate-900">{b.status}</p>
                        <p
                          className={`text-[11px] font-medium ${
                            b.auditStatus === 'Verified TXN'
                              ? 'text-emerald-800'
                              : b.auditStatus === 'Flagged'
                              ? 'text-red-700'
                              : 'text-amber-800'
                          }`}
                        >
                          {b.auditStatus}
                        </p>
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex flex-wrap justify-end gap-1.5">
                          {b.auditStatus !== 'Verified TXN' && (
                            <button
                              type="button"
                              onClick={() => onAuditStayTransaction(b.id, 'Verified TXN')}
                              className="px-2.5 py-1 bg-emerald-800 text-white rounded-md whitespace-nowrap cursor-pointer"
                            >
                              Verify TXN
                            </button>
                          )}
                          {b.auditStatus !== 'Flagged' && (
                            <button
                              type="button"
                              onClick={() => onAuditStayTransaction(b.id, 'Flagged')}
                              className="px-2.5 py-1 bg-white border border-slate-200 text-amber-800 rounded-md whitespace-nowrap cursor-pointer"
                            >
                              Flag TXN
                            </button>
                          )}
                          {b.status === 'Confirmed' && (
                            <button
                              type="button"
                              onClick={() => onUpdateStayBookingStatus(b.id, 'Checked-In')}
                              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-md whitespace-nowrap cursor-pointer"
                            >
                              Check In
                            </button>
                          )}
                          {b.status !== 'Cancelled' && (
                            <button
                              type="button"
                              onClick={() => onUpdateStayBookingStatus(b.id, 'Cancelled')}
                              className="px-2.5 py-1 bg-white border border-slate-200 text-red-700 rounded-md whitespace-nowrap cursor-pointer"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}

                {(ledgerType === 'All' || ledgerType === 'Guides') &&
                  guideBookings.map((g) => (
                    <tr key={g.id} className="hover:bg-slate-50">
                      <td className="py-3 pr-4 font-mono-tabular font-semibold text-slate-900">
                        {g.id}
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-slate-800">Guide Assignment</p>
                        <p className="text-[11px] text-slate-500">
                          {g.travelerName || 'Traveler'} ↔ {g.guideName}
                        </p>
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-slate-900">
                          {g.district} · {g.tripDate}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {g.packageType} · {g.negotiationHistory?.length ?? 0} bid round(s)
                        </p>
                      </td>
                      <td className="py-3 pr-4 text-right font-mono-tabular">
                        ৳{(g.counterFeeBdt ?? g.rateBdt).toLocaleString('en-US')}/day
                      </td>
                      <td className="py-3 pr-4 font-medium">{g.status}</td>
                      <td className="py-3 text-right">
                        <div className="inline-flex flex-wrap justify-end gap-1.5">
                          {(g.status === 'Requested' ||
                            g.status === 'Guide Proposal' ||
                            g.status === 'Countered' ||
                            g.status === 'Traveler Countered') && (
                            <button
                              type="button"
                              onClick={() => onUpdateGuideBookingStatus(g.id, 'Confirmed')}
                              className="px-2.5 py-1 bg-emerald-800 text-white rounded-md whitespace-nowrap cursor-pointer"
                            >
                              Confirm
                            </button>
                          )}
                          {g.status === 'Confirmed' && (
                            <button
                              type="button"
                              onClick={() => onUpdateGuideBookingStatus(g.id, 'Completed')}
                              className="px-2.5 py-1 bg-emerald-800 text-white rounded-md whitespace-nowrap cursor-pointer"
                            >
                              Release Payout
                            </button>
                          )}
                          {g.status !== 'Completed' && g.status !== 'Declined' && (
                            <button
                              type="button"
                              onClick={() => onUpdateGuideBookingStatus(g.id, 'Declined')}
                              className="px-2.5 py-1 bg-white border border-slate-200 text-red-700 rounded-md whitespace-nowrap cursor-pointer"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}

                {(ledgerType === 'All' || ledgerType === 'Open Leads') &&
                  openTourRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-slate-50">
                      <td className="py-3 pr-4 font-mono-tabular font-semibold text-slate-900">
                        {req.id}
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-slate-800">Open Trip Lead</p>
                        <p className="text-[11px] text-slate-500">{req.packagePreference}</p>
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-slate-900">
                          {req.travelerAlias} → {req.destinationName}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {req.district} · {req.preferredDate} · {req.durationDays}D ·{' '}
                          {req.groupSize} pax
                        </p>
                      </td>
                      <td className="py-3 pr-4 text-right font-mono-tabular">
                        ৳{req.budgetDailyBdt.toLocaleString('en-US')}/day
                      </td>
                      <td className="py-3 pr-4 font-medium">
                        <span
                          className={
                            req.status === 'Matched'
                              ? 'text-emerald-800'
                              : req.status === 'Open'
                              ? 'text-amber-800'
                              : 'text-slate-500'
                          }
                        >
                          {req.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        {onUpdateOpenRequestStatus && (
                          <div className="inline-flex flex-wrap justify-end gap-1.5">
                            {req.status !== 'Closed' ? (
                              <button
                                type="button"
                                onClick={() => onUpdateOpenRequestStatus(req.id, 'Closed')}
                                className="px-2.5 py-1 bg-white border border-slate-200 text-red-700 rounded-md whitespace-nowrap cursor-pointer"
                              >
                                Close Lead
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => onUpdateOpenRequestStatus(req.id, 'Open')}
                                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-md whitespace-nowrap cursor-pointer"
                              >
                                Reopen
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}

                {(ledgerType === 'All' || ledgerType === 'Quotes') &&
                  tripQuotes.map((q) => (
                    <tr key={q.id} className="hover:bg-slate-50">
                      <td className="py-3 pr-4 font-mono-tabular font-semibold text-slate-900">
                        {q.id}
                      </td>
                      <td className="py-3 pr-4">Custom Quote</td>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-slate-900">
                          {q.fullName} ({q.travelers} guests)
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {q.destinations.join(' + ')} · {q.preferredMonth}
                        </p>
                      </td>
                      <td className="py-3 pr-4 text-right font-mono-tabular">
                        ৳{q.totalBdt.toLocaleString('en-US')}
                      </td>
                      <td className="py-3 pr-4 font-medium">{q.status}</td>
                      <td className="py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          {q.status === 'Pending Dispatch' && (
                            <button
                              type="button"
                              onClick={() => onUpdateQuoteStatus(q.id, 'Itinerary Sent')}
                              className="px-2.5 py-1 bg-emerald-800 text-white rounded-md whitespace-nowrap cursor-pointer"
                            >
                              Dispatch Itinerary
                            </button>
                          )}
                          {q.status === 'Itinerary Sent' && (
                            <button
                              type="button"
                              onClick={() => onUpdateQuoteStatus(q.id, 'Confirmed')}
                              className="px-2.5 py-1 bg-emerald-800 text-white rounded-md whitespace-nowrap cursor-pointer"
                            >
                              Confirm Booking
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}

                {(ledgerType === 'All' || ledgerType === 'Payouts') &&
                  guideWithdrawals.map((w) => (
                    <tr key={w.id} className="hover:bg-slate-50">
                      <td className="py-3 pr-4 font-mono-tabular font-semibold text-slate-900">
                        {w.id}
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-slate-800">{w.method} Payout</p>
                        <p className="font-mono-tabular text-[11px] text-slate-500">
                          {w.accountNumber}
                        </p>
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-slate-900">
                          {guides.find((g) => g.id === w.guideId)?.name || w.guideId}
                        </p>
                        <p className="text-[11px] text-slate-500">{w.timestamp}</p>
                      </td>
                      <td className="py-3 pr-4 text-right font-mono-tabular">
                        ৳{w.amountBdt.toLocaleString('en-US')}
                      </td>
                      <td className="py-3 pr-4 font-medium text-emerald-800">{w.status}</td>
                      <td className="py-3 text-right text-[11px] text-slate-500">
                        Verified MFS Disbursement
                      </td>
                    </tr>
                  ))}

                {ledgerType === 'Payouts' && guideWithdrawals.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500">
                      No instant bKash or Nagad guide withdrawals have been requested yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
