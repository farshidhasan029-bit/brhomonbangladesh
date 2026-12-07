import { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CalendarCheck,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Compass,
  Copy,
  Download,
  HandCoins,
  LayoutDashboard,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  UserPlus,
  Wallet,
  X,
} from 'lucide-react';
import { Destination } from '../../data/destinations';
import {
  CommunityPost,
  EMERGENCY_CONTACTS,
  GuideWithdrawal,
  OpenTravelerRequest,
  TourGuide,
} from '../../data/bangladeshPlatformData';
import { Lang } from '../../i18n/translations';
import {
  BookingChatMessage,
  GuideBookingStatus,
  LogisticsBreakdown,
  SavedGuideBooking,
} from '../GuidesSection';
import { DashboardLayout, SidebarNavItem } from './DashboardLayout';

export type GuideTab = 'overview' | 'requests' | 'calendar' | 'checklists' | 'payouts' | 'qa';

interface TourGuideDashboardProps {
  lang: Lang;
  guides: TourGuide[];
  activeGuideId: string;
  userDisplayName?: string;
  userPhone?: string;
  userNidNumber?: string;
  isAccountBoundGuide?: boolean;
  onSelectActiveGuide: (id: string) => void;
  onActivateGuideProfile?: (data: {
    name: string;
    district: string;
    specialty: string;
    phone: string;
    dailyRateBdt: number;
    packageRateBdt: number;
    nidNumber: string;
  }) => Promise<void>;
  onToggleGuideAvailability: (id: string) => void;
  onUpdateGuideRates: (
    id: string,
    dailyRateBdt: number,
    packageRateBdt: number,
    extras?: Partial<Pick<TourGuide, 'packageLabel' | 'specialty' | 'maxGroupSize'>>
  ) => void;
  onUpdateBlockedDates: (id: string, blockedDates: string[]) => void;
  guideBookings: SavedGuideBooking[];
  openTourRequests: OpenTravelerRequest[];
  onSendGuideProposal: (payload: {
    openRequest: OpenTravelerRequest;
    guide: TourGuide;
    totalDailyFeeBdt: number;
    logisticsBreakdown: LogisticsBreakdown;
    meetupLocation: string;
    note: string;
  }) => void;
  onUpdateGuideBookingStatus: (id: string, status: GuideBookingStatus) => void;
  onCounterGuideBooking: (
    id: string,
    counterFeeBdt: number,
    counterNote: string,
    logisticsBreakdown?: LogisticsBreakdown
  ) => void;
  onSendBookingChat: (bookingId: string, message: BookingChatMessage) => void;
  guideWithdrawals: GuideWithdrawal[];
  onWithdrawEarnings: (withdrawal: GuideWithdrawal) => void;
  destinations: Destination[];
  onUpdateDestinationCondition: (destId: string, liveCondition: string) => void;
  communityPosts: CommunityPost[];
  onAddReply: (postId: string, text: string) => void;
  controlledTab?: GuideTab;
  onTabChange?: (tab: GuideTab) => void;
  actionFeedback?: { type: 'success' | 'error'; message: string } | null;
  onDismissFeedback?: () => void;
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

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const computeLogisticsBreakdown = (
  guideFeeBdt: number,
  transportFeeBdt: number,
  permitAllowanceBdt: number
): LogisticsBreakdown & { totalQuoteBdt: number } => {
  const cleanGuide = Math.max(500, Math.round(guideFeeBdt));
  const cleanTransport = Math.max(0, Math.round(transportFeeBdt));
  const cleanPermit = Math.max(0, Math.round(permitAllowanceBdt));
  const totalQuoteBdt = cleanGuide + cleanTransport + cleanPermit;
  const platformFeeBdt = Math.round(totalQuoteBdt * 0.08);
  const netGuideBdt = Math.max(0, totalQuoteBdt - platformFeeBdt);
  return {
    guideFeeBdt: cleanGuide,
    transportFeeBdt: cleanTransport,
    permitAllowanceBdt: cleanPermit,
    platformFeeBdt,
    netGuideBdt,
    totalQuoteBdt,
  };
};

export function TourGuideDashboard({
  lang,
  guides,
  activeGuideId,
  userDisplayName,
  userPhone,
  userNidNumber,
  isAccountBoundGuide = false,
  onSelectActiveGuide,
  onActivateGuideProfile,
  onToggleGuideAvailability,
  onUpdateGuideRates,
  onUpdateBlockedDates,
  guideBookings,
  openTourRequests,
  onSendGuideProposal,
  onUpdateGuideBookingStatus,
  onCounterGuideBooking,
  onSendBookingChat,
  guideWithdrawals,
  onWithdrawEarnings,
  destinations,
  onUpdateDestinationCondition,
  communityPosts,
  onAddReply,
  controlledTab,
  onTabChange,
  actionFeedback,
  onDismissFeedback,
}: TourGuideDashboardProps) {
  const [internalTab, setInternalTab] = useState<GuideTab>('overview');
  const activeTab = controlledTab ?? internalTab;
  const setActiveTab = (tab: GuideTab) => {
    setInternalTab(tab);
    onTabChange?.(tab);
  };

  // Requests sub-workspace: Inbox | Open Traveler Leads | Sent Proposals
  const [requestsSubTab, setRequestsSubTab] = useState<'inbox' | 'leads' | 'sent'>('inbox');
  const [bookingFilter, setBookingFilter] = useState<
    'All' | 'Requested' | 'Traveler Countered' | 'Confirmed' | 'Completed' | 'Declined'
  >('All');
  const [leadDistrictFilter, setLeadDistrictFilter] = useState<string>('All');
  const [payoutSearch, setPayoutSearch] = useState('');

  const [localFeedback, setLocalFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const showLocalFeedback = (type: 'success' | 'error', message: string) => {
    setLocalFeedback({ type, message });
    window.setTimeout(() => {
      setLocalFeedback((curr) => (curr?.message === message ? null : curr));
    }, 3500);
  };

  // Active Guide selection with safe fallback
  const fallbackGuide: TourGuide = useMemo(
    () => ({
      id: 'guide-fallback',
      name: userDisplayName || 'Partner Guide',
      nameBn: userDisplayName || 'পার্টনার গাইড',
      district: 'Bangladesh',
      destinationId: destinations[0]?.id || 'sajek-valley',
      specialty: 'Regional Trekking & Checkpost Escort',
      languages: ['Bangla', 'English'],
      nidVerified: false,
      nidNumber: userNidNumber || 'PENDING',
      touristPoliceCleared: false,
      policeClearanceId: 'PENDING-CHECK',
      indigenousResidentBadge: null,
      communityCert: null,
      dailyRateBdt: 1500,
      packageRateBdt: 6500,
      packageLabel: 'Local Escort + Transport Coordination',
      rating: 5,
      tripsCompleted: 0,
      phone: userPhone || '+880 1700-000000',
      availableThisWeek: true,
      status: 'Pending Review',
      maxGroupSize: 8,
      blockedDates: [],
    }),
    [userDisplayName, userNidNumber, userPhone, destinations]
  );

  const activeGuide = useMemo(
    () => guides.find((g) => g.id === activeGuideId) ?? guides[0] ?? fallbackGuide,
    [guides, activeGuideId, fallbackGuide]
  );

  // Onboarding draft if guide signed in without a linked guides/{guideId} doc yet
  const [onboardName, setOnboardName] = useState(userDisplayName || '');
  const [onboardDistrict, setOnboardDistrict] = useState('Bandarban (Thanchi & Keokradong)');
  const [onboardSpecialty, setOnboardSpecialty] = useState(
    'Hill Trekking, Chander Gari & River Navigation'
  );
  const [onboardPhone, setOnboardPhone] = useState(userPhone || '+880 1711-000000');
  const [onboardNid, setOnboardNid] = useState(userNidNumber || '');
  const [onboardDailyRate, setOnboardDailyRate] = useState('1600');
  const [onboardPackageRate, setOnboardPackageRate] = useState('7800');
  const [onboardBusy, setOnboardBusy] = useState(false);
  const [onboardError, setOnboardError] = useState<string | null>(null);

  useEffect(() => {
    if (userDisplayName && !onboardName) setOnboardName(userDisplayName);
    if (userPhone && onboardPhone === '+880 1711-000000') setOnboardPhone(userPhone);
    if (userNidNumber && !onboardNid) setOnboardNid(userNidNumber);
  }, [userDisplayName, userPhone, userNidNumber, onboardName, onboardPhone, onboardNid]);

  // Rate & profile card editor state
  const [dailyDraft, setDailyDraft] = useState<string>(String(activeGuide.dailyRateBdt));
  const [packageDraft, setPackageDraft] = useState<string>(String(activeGuide.packageRateBdt));
  const [packageLabelDraft, setPackageLabelDraft] = useState<string>(activeGuide.packageLabel);
  const [specialtyDraft, setSpecialtyDraft] = useState<string>(activeGuide.specialty);
  const [maxGroupDraft, setMaxGroupDraft] = useState<string>(
    String(activeGuide.maxGroupSize ?? 10)
  );
  const [rateSavedNotice, setRateSavedNotice] = useState(false);

  useEffect(() => {
    setDailyDraft(String(activeGuide.dailyRateBdt));
    setPackageDraft(String(activeGuide.packageRateBdt));
    setPackageLabelDraft(activeGuide.packageLabel);
    setSpecialtyDraft(activeGuide.specialty);
    setMaxGroupDraft(String(activeGuide.maxGroupSize ?? 10));
  }, [
    activeGuide.id,
    activeGuide.dailyRateBdt,
    activeGuide.packageRateBdt,
    activeGuide.packageLabel,
    activeGuide.specialty,
    activeGuide.maxGroupSize,
  ]);

  useEffect(() => {
    setWithdrawAccount(activeGuide.phone);
    setFieldDestId(activeGuide.destinationId || destinations[0]?.id || 'sajek-valley');
  }, [activeGuide.id, activeGuide.phone, activeGuide.destinationId, destinations]);

  // Calendar view month state (default Dec 2026 to match active schedule)
  const [calYear, setCalYear] = useState(2026);
  const [calMonth, setCalMonth] = useState(11); // 0-indexed: 11 = December

  // Unified Wage Negotiation / Outbound Proposal Composer Modal
  const [proposalLead, setProposalLead] = useState<OpenTravelerRequest | null>(null);
  const [counterTarget, setCounterTarget] = useState<SavedGuideBooking | null>(null);
  const [wageGuideFee, setWageGuideFee] = useState<number>(activeGuide.dailyRateBdt);
  const [wageTransportFee, setWageTransportFee] = useState<number>(0);
  const [wagePermitFee, setWagePermitFee] = useState<number>(0);
  const [proposalMeetupDraft, setProposalMeetupDraft] = useState<string>('');
  const [wageNoteDraft, setWageNoteDraft] = useState<string>('');

  // Instant bKash/Nagad Withdrawal Form
  const [withdrawMethod, setWithdrawMethod] = useState<'bKash' | 'Nagad'>('bKash');
  const [withdrawAccount, setWithdrawAccount] = useState(activeGuide.phone);
  const [withdrawAmount, setWithdrawAmount] = useState('1500');
  const [withdrawNotice, setWithdrawNotice] = useState<string | null>(null);

  // Checkpost procedures + manifest generator + live trail note form
  const [checkedProcedures, setCheckedProcedures] = useState<Record<string, boolean>>({
    'proc-nid': true,
    'proc-convoy': false,
    'proc-vessel': true,
    'proc-lnt': false,
  });
  const [manifestBookingId, setManifestBookingId] = useState<string>('');
  const [manifestCopied, setManifestCopied] = useState(false);
  const [fieldDestId, setFieldDestId] = useState<string>(
    activeGuide.destinationId || destinations[0].id
  );
  const [fieldConditionNote, setFieldConditionNote] = useState('');
  const [conditionUpdatedNotice, setConditionUpdatedNotice] = useState(false);

  // Persisted Traveler Chat Modal
  const [chatBookingId, setChatBookingId] = useState<string | null>(null);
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

  // Split bookings into Inbox (incoming / agreed / completed) vs Outbound Sent Proposals
  const inboxBookings = useMemo(
    () =>
      myBookings.filter(
        (b) =>
          b.status === 'Requested' ||
          b.status === 'Traveler Countered' ||
          b.status === 'Confirmed' ||
          b.status === 'Completed' ||
          b.status === 'Declined'
      ),
    [myBookings]
  );

  const sentProposalBookings = useMemo(
    () =>
      myBookings.filter(
        (b) =>
          b.initiatedBy === 'guide' ||
          b.status === 'Guide Proposal' ||
          b.status === 'Countered' ||
          b.status === 'Traveler Countered'
      ),
    [myBookings]
  );

  const filteredInboxBookings = useMemo(() => {
    if (bookingFilter === 'All') return inboxBookings;
    return inboxBookings.filter((b) => b.status === bookingFilter);
  }, [inboxBookings, bookingFilter]);

  const filteredOpenLeads = useMemo(() => {
    const openOnly = openTourRequests.filter((r) => r.status === 'Open');
    if (leadDistrictFilter === 'All') return openOnly;
    return openOnly.filter((r) =>
      r.district.toLowerCase().includes(leadDistrictFilter.toLowerCase())
    );
  }, [openTourRequests, leadDistrictFilter]);

  const confirmedUpcomingTours = useMemo(
    () => myBookings.filter((b) => b.status === 'Confirmed'),
    [myBookings]
  );

  const actionNeededBookings = useMemo(
    () =>
      myBookings.filter(
        (b) => b.status === 'Requested' || b.status === 'Traveler Countered'
      ),
    [myBookings]
  );

  const requestedCount = actionNeededBookings.length;
  const openLeadsCount = openTourRequests.filter((r) => r.status === 'Open').length;
  const confirmedCount = confirmedUpcomingTours.length;
  const completedCount = myBookings.filter((b) => b.status === 'Completed').length;

  const myWithdrawals = useMemo(
    () => guideWithdrawals.filter((w) => w.guideId === activeGuide.id),
    [guideWithdrawals, activeGuide.id]
  );

  const totalEscrowNetBdt = myBookings
    .filter((b) => b.status === 'Confirmed' || b.status === 'Completed')
    .reduce((sum, b) => sum + Math.round(b.rateBdt * 0.92), 0);
  const baselineEarnedBdt = 6400;
  const totalWithdrawnBdt = myWithdrawals.reduce((sum, w) => sum + w.amountBdt, 0);
  const withdrawableBalanceBdt = Math.max(
    0,
    baselineEarnedBdt + totalEscrowNetBdt - totalWithdrawnBdt
  );

  const activeChatBooking = useMemo(
    () => myBookings.find((b) => b.id === chatBookingId) ?? null,
    [myBookings, chatBookingId]
  );

  const selectedManifestTour = useMemo(
    () =>
      confirmedUpcomingTours.find((b) => b.id === manifestBookingId) ??
      confirmedUpcomingTours[0] ??
      null,
    [confirmedUpcomingTours, manifestBookingId]
  );

  const blockedDatesSet = useMemo(
    () => new Set(activeGuide.blockedDates ?? []),
    [activeGuide.blockedDates]
  );

  const confirmedDatesMap = useMemo(() => {
    const map = new Map<string, SavedGuideBooking>();
    for (const b of myBookings) {
      if (b.status === 'Confirmed') map.set(b.tripDate, b);
    }
    return map;
  }, [myBookings]);

  const pendingDatesMap = useMemo(() => {
    const map = new Map<string, SavedGuideBooking>();
    for (const b of myBookings) {
      if (
        b.status === 'Requested' ||
        b.status === 'Guide Proposal' ||
        b.status === 'Countered' ||
        b.status === 'Traveler Countered'
      ) {
        map.set(b.tripDate, b);
      }
    }
    return map;
  }, [myBookings]);

  const liveBreakdown = useMemo(
    () => computeLogisticsBreakdown(wageGuideFee, wageTransportFee, wagePermitFee),
    [wageGuideFee, wageTransportFee, wagePermitFee]
  );

  const navItems: SidebarNavItem[] = [
    { id: 'overview', label: 'Overview & Dispatch', icon: LayoutDashboard },
    {
      id: 'requests',
      label: 'Requests & Proposals',
      icon: CalendarCheck,
      count: requestedCount + openLeadsCount,
    },
    { id: 'calendar', label: 'Calendar & Rate Card', icon: Calendar },
    { id: 'checklists', label: 'Checkpost Ops & SOS', icon: ClipboardCheck },
    { id: 'payouts', label: 'Earnings & Payouts', icon: Wallet },
    {
      id: 'qa',
      label: 'Local Q&A Desk',
      icon: MessageSquare,
      count: communityPosts.filter((p) => !p.flagged).length,
    },
  ];

  const openProposalComposer = (lead: OpenTravelerRequest) => {
    setCounterTarget(null);
    setProposalLead(lead);
    const isTransport = lead.packagePreference === 'Guide + Transport';
    setWageGuideFee(activeGuide.dailyRateBdt);
    setWageTransportFee(
      isTransport ? Math.max(2000, activeGuide.packageRateBdt - activeGuide.dailyRateBdt) : 0
    );
    setWagePermitFee(isTransport ? 500 : 0);
    setProposalMeetupDraft(lead.meetupPoint);
    setWageNoteDraft(
      isTransport
        ? `Includes ${activeGuide.packageLabel}, convoy briefing & checkpost registration.`
        : 'Dedicated certified local escort, trail safety gear & local dialect translation.'
    );
  };

  const openCounterComposer = (booking: SavedGuideBooking) => {
    setProposalLead(null);
    setCounterTarget(booking);
    const currentFee = booking.counterFeeBdt ?? booking.offeredFeeBdt;
    if (booking.logisticsBreakdown) {
      setWageGuideFee(booking.logisticsBreakdown.guideFeeBdt);
      setWageTransportFee(booking.logisticsBreakdown.transportFeeBdt);
      setWagePermitFee(booking.logisticsBreakdown.permitAllowanceBdt);
    } else if (booking.packageType !== 'Guide Only') {
      const base = activeGuide.dailyRateBdt;
      setWageGuideFee(base);
      setWageTransportFee(Math.max(500, currentFee - base + 500));
      setWagePermitFee(0);
    } else {
      setWageGuideFee(currentFee + 400);
      setWageTransportFee(0);
      setWagePermitFee(0);
    }
    setWageNoteDraft('Adjusted for group logistics, hill permit & fuel surcharge');
  };

  const handleConfirmWageComposer = (e: React.FormEvent) => {
    e.preventDefault();
    const { guideFeeBdt, transportFeeBdt, permitAllowanceBdt, platformFeeBdt, netGuideBdt, totalQuoteBdt } =
      liveBreakdown;
    const breakdown: LogisticsBreakdown = {
      guideFeeBdt,
      transportFeeBdt,
      permitAllowanceBdt,
      platformFeeBdt,
      netGuideBdt,
    };

    if (proposalLead) {
      onSendGuideProposal({
        openRequest: proposalLead,
        guide: activeGuide,
        totalDailyFeeBdt: totalQuoteBdt,
        logisticsBreakdown: breakdown,
        meetupLocation: proposalMeetupDraft.trim() || proposalLead.meetupPoint,
        note:
          wageNoteDraft.trim() ||
          'Verified local guide proposal with checkpost clearance support.',
      });
      setProposalLead(null);
      setRequestsSubTab('sent');
    } else if (counterTarget) {
      onCounterGuideBooking(
        counterTarget.id,
        totalQuoteBdt,
        wageNoteDraft.trim() || 'Includes local transit & checkpost permit adjustment',
        breakdown
      );
      setCounterTarget(null);
    }
  };

  const handleSaveRates = (e: React.FormEvent) => {
    e.preventDefault();
    const d = Math.min(50000, Math.max(500, Math.round(Number(dailyDraft) || activeGuide.dailyRateBdt)));
    const p = Math.min(200000, Math.max(500, Math.round(Number(packageDraft) || activeGuide.packageRateBdt)));
    const label = (packageLabelDraft.trim() || activeGuide.packageLabel).slice(0, 160);
    const spec = (specialtyDraft.trim() || activeGuide.specialty).slice(0, 240);
    if (label.length < 2 || spec.length < 2) {
      showLocalFeedback('error', 'Scope label and specialty must be at least 2 characters.');
      return;
    }
    onUpdateGuideRates(activeGuide.id, d, p, {
      packageLabel: label,
      specialty: spec,
      maxGroupSize: Math.min(40, Math.max(1, Math.round(Number(maxGroupDraft) || 10))),
    });
    setRateSavedNotice(true);
    window.setTimeout(() => setRateSavedNotice(false), 2500);
  };

  const handleToggleCalendarDate = (isoDate: string) => {
    const confirmedTour = confirmedDatesMap.get(isoDate);
    if (confirmedTour) {
      showLocalFeedback(
        'error',
        `${isoDate} is locked by confirmed tour ${confirmedTour.id} (${confirmedTour.travelerName || 'Traveler'}).`
      );
      return;
    }
    const isAlreadyBlocked = blockedDatesSet.has(isoDate);
    if (!isAlreadyBlocked && blockedDatesSet.size >= 60) {
      showLocalFeedback('error', 'Maximum limit of 60 blocked blackout dates reached.');
      return;
    }
    const next = isAlreadyBlocked
      ? Array.from(blockedDatesSet).filter((d) => d !== isoDate)
      : [...Array.from(blockedDatesSet), isoDate].slice(0, 60);
    onUpdateBlockedDates(activeGuide.id, next);
  };

  const handleInstantWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    if (withdrawableBalanceBdt < 100) {
      showLocalFeedback('error', 'Minimum bKash/Nagad withdrawal is ৳100 BDT.');
      return;
    }
    const cleanAccount = withdrawAccount.trim();
    if (cleanAccount.length < 6 || cleanAccount.length > 24) {
      showLocalFeedback('error', 'Enter a valid 6–24 character bKash or Nagad wallet number.');
      return;
    }
    const requested = Math.round(Number(withdrawAmount) || 0);
    const amount = Math.min(200000, withdrawableBalanceBdt, Math.max(100, requested));
    if (amount < 100) {
      showLocalFeedback('error', 'Withdrawal amount must be at least ৳100 BDT.');
      return;
    }
    const entry: GuideWithdrawal = {
      id: `WDL-${Math.floor(10000 + Math.random() * 90000)}`,
      guideId: activeGuide.id,
      method: withdrawMethod,
      accountNumber: cleanAccount,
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
    const note = fieldConditionNote.trim().slice(0, 400);
    if (note.length < 4) {
      showLocalFeedback('error', 'Please enter at least 4 characters describing trail/water conditions.');
      return;
    }
    onUpdateDestinationCondition(fieldDestId, note);
    setFieldConditionNote('');
    setConditionUpdatedNotice(true);
    window.setTimeout(() => setConditionUpdatedNotice(false), 2500);
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChatBooking) return;
    const text = chatDraft.trim().slice(0, 300);
    if (!text) return;
    onSendBookingChat(activeChatBooking.id, {
      sender: activeGuide.name,
      role: 'guide',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
    setChatDraft('');
  };

  const handleCopyManifest = async () => {
    if (!selectedManifestTour) return;
    const lines = [
      `BHROMONBANGLADESH CHECKPOST ESCORT MANIFEST`,
      `Booking Ref: ${selectedManifestTour.id} (${selectedManifestTour.voucherCode || 'N/A'})`,
      `District / Gate: ${selectedManifestTour.district} — ${selectedManifestTour.meetupLocation}`,
      `Date & Duration: ${selectedManifestTour.tripDate} (${selectedManifestTour.durationDays || 2} days)`,
      `Lead Traveler: ${selectedManifestTour.travelerName || 'Traveler Group'} (${selectedManifestTour.travelerPhone || 'N/A'})`,
      `Group Size: ${selectedManifestTour.groupSize} traveler(s) (Original NIDs Verified)`,
      `Escort Guide: ${activeGuide.name} · NID: ${activeGuide.nidNumber} · Police Clearance: ${activeGuide.policeClearanceId}`,
      `Guide Contact: ${activeGuide.phone}`,
      `Scope: ${selectedManifestTour.packageType}`,
    ].join('\n');
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(lines);
      } else {
        throw new Error('Clipboard API unavailable');
      }
      setManifestCopied(true);
      showLocalFeedback('success', `Checkpost manifest copied for ${selectedManifestTour.id}.`);
      window.setTimeout(() => setManifestCopied(false), 2500);
    } catch {
      try {
        const el = document.createElement('textarea');
        el.value = lines;
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
        setManifestCopied(true);
        showLocalFeedback('success', `Checkpost manifest copied for ${selectedManifestTour.id}.`);
        window.setTimeout(() => setManifestCopied(false), 2500);
      } catch {
        showLocalFeedback('error', 'Clipboard copy was blocked by browser permissions.');
      }
    }
  };

  const handleExportPayoutsCsv = () => {
    const rows = [
      ['Type', 'Reference ID', 'Details / District', 'Gross / Wallet (BDT)', 'Net 92% (BDT)', 'Status'].join(','),
      ...myWithdrawals.map((w) =>
        [
          'Withdrawal',
          w.id,
          `"${w.method} (${w.accountNumber})"`,
          `-${w.amountBdt}`,
          `-${w.amountBdt}`,
          `${w.status} (${w.timestamp})`,
        ].join(',')
      ),
      ...myBookings.map((b) =>
        [
          'Escort Booking',
          b.id,
          `"${b.travelerName || 'Traveler Member'} - ${b.district}"`,
          String(b.rateBdt),
          String(Math.round(b.rateBdt * 0.92)),
          b.status,
        ].join(',')
      ),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BhromonBangladesh-Guide-Payouts-${activeGuide.id}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showLocalFeedback('success', 'Exported escrow & withdrawal ledger CSV.');
  };

  const handleActivateProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onActivateGuideProfile) return;
    const cleanName = (onboardName.trim() || userDisplayName || '').slice(0, 120);
    const cleanPhone = onboardPhone.trim().slice(0, 24);
    const cleanNid = onboardNid.trim().slice(0, 40);
    const cleanSpec = onboardSpecialty.trim().slice(0, 240);
    if (cleanName.length < 2 || cleanPhone.length < 6 || cleanNid.length < 4 || cleanSpec.length < 2) {
      setOnboardError(
        'Please complete your Full Name, 6+ digit Mobile, 4+ char NID Number, and Field Specialty.'
      );
      return;
    }
    setOnboardBusy(true);
    setOnboardError(null);
    try {
      await onActivateGuideProfile({
        name: cleanName,
        district: onboardDistrict.trim().slice(0, 120),
        specialty: cleanSpec,
        phone: cleanPhone,
        dailyRateBdt: Math.min(50000, Math.max(500, Math.round(Number(onboardDailyRate) || 1500))),
        packageRateBdt: Math.min(200000, Math.max(500, Math.round(Number(onboardPackageRate) || 6500))),
        nidNumber: cleanNid,
      });
    } catch (err) {
      setOnboardError(
        err instanceof Error ? err.message : 'Unable to save guide profile right now.'
      );
    } finally {
      setOnboardBusy(false);
    }
  };

  const calendarCells = useMemo(() => {
    const firstDay = new Date(calYear, calMonth, 1).getDay();
    const totalDays = new Date(calYear, calMonth + 1, 0).getDate();
    const cells: (string | null)[] = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let day = 1; day <= totalDays; day++) {
      const mm = String(calMonth + 1).padStart(2, '0');
      const dd = String(day).padStart(2, '0');
      cells.push(`${calYear}-${mm}-${dd}`);
    }
    return cells;
  }, [calYear, calMonth]);

  const monthHeading = new Date(calYear, calMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const currentTabLabel = navItems.find((i) => i.id === activeTab)?.label ?? 'Overview';

  return (
    <DashboardLayout
      roleTitle={lang === 'bn' ? 'ট্যুর গাইড ড্যাশবোর্ড' : 'Tour Guide Dashboard'}
      roleSubtitle="Field Partner Operations · Verified Escort Portal"
      breadcrumbCurrent={currentTabLabel}
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={(id) => setActiveTab(id as GuideTab)}
      sidebarFooter={
        <div className="space-y-2">
          <div className="space-y-0.5">
            <p className="font-semibold text-slate-900">KYC Clearance ID</p>
            <p className="font-mono-tabular text-[11px] text-slate-700">{activeGuide.nidNumber}</p>
            <p className="font-mono-tabular text-[11px] text-emerald-800 font-medium">
              {activeGuide.policeClearanceId}
            </p>
          </div>
          <div className="pt-2 border-t border-slate-200 space-y-1">
            <p className="text-[11px] font-semibold text-red-700">Field Emergency Quick-Dial</p>
            <a
              href="tel:999"
              className="block font-mono-tabular text-[11px] text-slate-800 hover:text-emerald-800"
            >
              National SOS: 999
            </a>
            <a
              href="tel:01320163599"
              className="block font-mono-tabular text-[11px] text-slate-800 hover:text-emerald-800"
            >
              Tourist Police: 01320-163599
            </a>
          </div>
        </div>
      }
      headerActions={
        isAccountBoundGuide ? (
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500">Escort Profile:</span>
            <span className="font-semibold text-slate-900">{activeGuide.name}</span>
            <span className="text-slate-400">·</span>
            <span className="font-mono-tabular text-emerald-800 font-medium">
              {activeGuide.district}
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs">
            <label htmlFor="guide-profile-switch" className="text-slate-500 whitespace-nowrap">
              Active Guide:
            </label>
            <select
              id="guide-profile-switch"
              value={activeGuide.id}
              onChange={(e) => onSelectActiveGuide(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900"
            >
              {guides.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} ({g.district})
                </option>
              ))}
            </select>
          </div>
        )
      }
    >
      {/* Unified Action Feedback Banner */}
      {(localFeedback || actionFeedback) && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-xs font-medium ${
            (localFeedback || actionFeedback)?.type === 'error'
              ? 'bg-red-50 border-red-300 text-red-900'
              : 'bg-emerald-50 border-emerald-700/40 text-emerald-950'
          }`}
        >
          <span>{(localFeedback || actionFeedback)?.message}</span>
          <button
            type="button"
            onClick={() => {
              setLocalFeedback(null);
              onDismissFeedback?.();
            }}
            aria-label="Dismiss status notice"
            className="p-1 rounded hover:bg-black/5 cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Inline Profile Activation Banner if signed in as Guide without own Guide Listing */}
      {!isAccountBoundGuide && onActivateGuideProfile && (
        <form
          onSubmit={handleActivateProfileSubmit}
          className="bg-emerald-50/70 border border-emerald-700/30 rounded-xl p-5 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-emerald-900 flex items-center gap-1.5">
                <UserPlus className="w-4 h-4" />
                <span>Complete &amp; Activate Your Personal Tour Guide Listing</span>
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                You are viewing demo guide dispatch data. Publish your own NID &amp; wage card so
                traveler requests and proposals bind directly to your account.
              </p>
            </div>
          </div>

          {onboardError && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {onboardError}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Full Guide Name</label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={120}
                value={onboardName}
                onChange={(e) => setOnboardName(e.target.value)}
                placeholder="e.g. Farshid Hasan"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Operating District</label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={120}
                value={onboardDistrict}
                onChange={(e) => setOnboardDistrict(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">Contact Mobile</label>
              <input
                type="tel"
                required
                minLength={6}
                maxLength={24}
                value={onboardPhone}
                onChange={(e) => setOnboardPhone(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg font-mono-tabular"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">National ID (NID)</label>
              <input
                type="text"
                required
                minLength={4}
                maxLength={40}
                value={onboardNid}
                onChange={(e) => setOnboardNid(e.target.value)}
                placeholder="NID-199X-XXXX-XXXXX"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg font-mono-tabular"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Base Daily Fee (৳ BDT)
              </label>
              <input
                type="number"
                min={500}
                max={50000}
                step={100}
                required
                value={onboardDailyRate}
                onChange={(e) => setOnboardDailyRate(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg font-mono-tabular"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Full Transport Package (৳)
              </label>
              <input
                type="number"
                min={500}
                max={200000}
                step={100}
                required
                value={onboardPackageRate}
                onChange={(e) => setOnboardPackageRate(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg font-mono-tabular"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <input
              type="text"
              required
              minLength={2}
              maxLength={240}
              value={onboardSpecialty}
              onChange={(e) => setOnboardSpecialty(e.target.value)}
              placeholder="Field specialty (e.g. Remakri boats, Sajek convoys, wildlife trails)"
              className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
            />
            <button
              type="submit"
              disabled={onboardBusy}
              className="px-4 py-2 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 disabled:bg-slate-400 rounded-lg cursor-pointer whitespace-nowrap"
            >
              {onboardBusy ? 'Activating...' : 'Activate My Guide Profile'}
            </button>
          </div>
        </form>
      )}

      {/* TAB 1: OVERVIEW, KYC CARD, URGENT NEGOTIATIONS & CONFIRMED DISPATCH */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Identity & Availability Switcher */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="space-y-1.5">
                <p className="text-xs text-slate-500">
                  {activeGuide.district} ·{' '}
                  <span className="font-mono-tabular">
                    {activeGuide.rating.toFixed(2)} ★ ({activeGuide.tripsCompleted} trips)
                  </span>{' '}
                  · Account:{' '}
                  <span className="font-medium text-slate-900">{activeGuide.status}</span>
                </p>
                <h1 className="font-display text-2xl font-semibold text-slate-900">
                  {lang === 'bn' ? activeGuide.nameBn : activeGuide.name}
                </h1>
                <p className="text-sm text-slate-600">{activeGuide.specialty}</p>
              </div>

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

            {/* KYC & Verification Strip */}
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
                  {activeGuide.nidVerified ? 'Verified by BhromonBangladesh KYC' : 'Verification Pending'}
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
                <p className="text-slate-500">Rates &amp; Group Limit</p>
                <p className="font-mono-tabular font-semibold text-slate-900">
                  ৳{activeGuide.dailyRateBdt.toLocaleString('en-US')}/day · Pkg ৳
                  {activeGuide.packageRateBdt.toLocaleString('en-US')}
                </p>
                <p className="text-slate-600">
                  Max {activeGuide.maxGroupSize ?? 10} guests · {activeGuide.languages.join(' · ')}
                </p>
              </div>
            </div>
          </div>

          {/* 4-Column Guide KPI Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => {
                setBookingFilter('All');
                setRequestsSubTab('inbox');
                setActiveTab('requests');
              }}
              className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-4 text-left cursor-pointer transition-colors"
            >
              <p className="text-xs text-slate-500">Pending Requests &amp; Counters</p>
              <p className="font-mono-tabular text-2xl font-semibold text-amber-800 mt-1">
                {requestedCount}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">Accept or negotiate wage</p>
            </button>
            <button
              type="button"
              onClick={() => {
                setRequestsSubTab('leads');
                setActiveTab('requests');
              }}
              className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-4 text-left cursor-pointer transition-colors"
            >
              <p className="text-xs text-slate-500">Open Traveler Leads</p>
              <p className="font-mono-tabular text-2xl font-semibold text-emerald-800 mt-1">
                {openLeadsCount}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">Pitch custom guide proposals</p>
            </button>
            <button
              type="button"
              onClick={() => {
                setBookingFilter('Confirmed');
                setRequestsSubTab('inbox');
                setActiveTab('requests');
              }}
              className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-4 text-left cursor-pointer transition-colors"
            >
              <p className="text-xs text-slate-500">Confirmed Tours</p>
              <p className="font-mono-tabular text-2xl font-semibold text-slate-900 mt-1">
                {confirmedCount}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                {completedCount + activeGuide.tripsCompleted} completed overall
              </p>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('payouts')}
              className="bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-4 text-left cursor-pointer transition-colors"
            >
              <p className="text-xs text-slate-500">Withdrawable Balance</p>
              <p className="font-mono-tabular text-2xl font-semibold text-emerald-800 mt-1">
                ৳{withdrawableBalanceBdt.toLocaleString('en-US')}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">Instant bKash / Nagad payout</p>
            </button>
          </div>

          {/* Urgent Action Queue + Confirmed Dispatch */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Action Needed: Incoming Hire Requests & Traveler Counters */}
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    Needs Your Response ({actionNeededBookings.length})
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Incoming traveler hires and counter-wage responses.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setRequestsSubTab('leads');
                    setActiveTab('requests');
                  }}
                  className="text-xs font-medium text-emerald-800 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Browse Open Leads ({openLeadsCount})
                </button>
              </div>

              {actionNeededBookings.length === 0 ? (
                <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl text-center space-y-2">
                  <p className="text-xs font-medium text-slate-800">
                    No pending traveler requests right now
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setRequestsSubTab('leads');
                      setActiveTab('requests');
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-white bg-emerald-800 rounded-lg cursor-pointer"
                  >
                    Send Proposal to Open Travelers
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-200">
                  {actionNeededBookings.map((b) => (
                    <div key={b.id} className="py-3.5 space-y-2 text-xs">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold text-slate-900">
                            {b.travelerName || 'Traveler Group'} ·{' '}
                            <span className="font-mono-tabular text-slate-600">
                              {b.groupSize} pax · {b.tripDate}
                            </span>
                          </p>
                          <p className="text-slate-600 mt-0.5">
                            {b.meetupLocation} · {b.packageType}
                          </p>
                        </div>
                        <div className="text-right font-mono-tabular shrink-0">
                          <p className="font-semibold text-slate-900">
                            ৳{(b.counterFeeBdt ?? b.offeredFeeBdt).toLocaleString('en-US')}/day
                          </p>
                          <p className="text-[11px] text-amber-800 font-medium">{b.status}</p>
                        </div>
                      </div>

                      {b.counterNote && (
                        <p className="text-[11px] text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
                          Note: {b.counterNote}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onUpdateGuideBookingStatus(b.id, 'Confirmed')}
                          className="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white font-medium rounded-lg cursor-pointer"
                        >
                          Accept ৳{(b.counterFeeBdt ?? b.offeredFeeBdt).toLocaleString('en-US')}
                        </button>
                        <button
                          type="button"
                          onClick={() => openCounterComposer(b)}
                          className="px-3 py-1.5 bg-amber-50 border border-amber-300 hover:bg-amber-100 text-amber-900 font-medium rounded-lg cursor-pointer"
                        >
                          Negotiate Wage
                        </button>
                        <button
                          type="button"
                          onClick={() => setChatBookingId(b.id)}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg cursor-pointer"
                        >
                          Chat
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Confirmed Upcoming Dispatch Schedule */}
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    Confirmed Dispatch Schedule
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Assigned checkpost meetups, dial numbers &amp; manifest prep.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('checklists')}
                  className="text-xs font-medium text-emerald-800 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Checkpost Manifest
                </button>
              </div>

              {confirmedUpcomingTours.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center bg-slate-50 border border-slate-200 rounded-lg">
                  No confirmed tours scheduled yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-200">
                  {confirmedUpcomingTours.map((tour) => (
                    <div key={tour.id} className="py-3.5 space-y-2 text-xs">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-0.5">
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
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <a
                          href={`tel:${(tour.travelerPhone || '+8801711000000').replace(
                            /[^0-9+]/g,
                            ''
                          )}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-700 text-emerald-900 hover:bg-emerald-100 rounded-lg font-mono-tabular font-medium whitespace-nowrap"
                        >
                          <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{tour.travelerPhone || '+880 1711-000000'}</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => setChatBookingId(tour.id)}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-medium cursor-pointer"
                        >
                          Chat
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setManifestBookingId(tour.id);
                            setActiveTab('checklists');
                          }}
                          className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg font-medium cursor-pointer"
                        >
                          Prep Manifest
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TWO-WAY REQUESTS, OPEN TRAVELER LEADS & WAGE NEGOTIATIONS */}
      {activeTab === 'requests' && (
        <div className="space-y-5">
          {/* Sub-tab switcher: Inbox | Open Traveler Leads | Sent Proposals */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setRequestsSubTab('inbox')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap ${
                  requestsSubTab === 'inbox'
                    ? 'bg-emerald-800 text-white'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                Incoming Requests ({inboxBookings.length})
              </button>
              <button
                type="button"
                onClick={() => setRequestsSubTab('leads')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap ${
                  requestsSubTab === 'leads'
                    ? 'bg-emerald-800 text-white'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Open Traveler Leads ({openLeadsCount})</span>
              </button>
              <button
                type="button"
                onClick={() => setRequestsSubTab('sent')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap ${
                  requestsSubTab === 'sent'
                    ? 'bg-emerald-800 text-white'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <HandCoins className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sent Proposals &amp; Negotiations ({sentProposalBookings.length})</span>
              </button>
            </div>

            <p className="text-xs text-slate-500">
              Send proposals to open trips or negotiate multi-round daily wages &amp; transport.
            </p>
          </div>

          {/* SUB-TAB A: INBOX REQUESTS */}
          {requestsSubTab === 'inbox' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-xl font-semibold text-slate-900">
                    Incoming Hire Requests &amp; Active Tours
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Accept traveler terms, propose an itemized wage counter-offer, or chat before
                    meetup.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
                  {(
                    [
                      'All',
                      'Requested',
                      'Traveler Countered',
                      'Confirmed',
                      'Completed',
                      'Declined',
                    ] as const
                  ).map((status) => (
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
                  ))}
                </div>
              </div>

              {filteredInboxBookings.length === 0 ? (
                <div className="p-10 text-center bg-slate-50 border border-slate-200 rounded-xl">
                  <p className="text-sm font-medium text-slate-800">
                    No {bookingFilter === 'All' ? '' : bookingFilter.toLowerCase()} requests found
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Check Open Traveler Leads to send direct guide proposals for upcoming trips.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-200">
                  {filteredInboxBookings.map((b) => {
                    const effectiveFee = b.counterFeeBdt ?? b.offeredFeeBdt;
                    const estNet = Math.round(effectiveFee * 0.92);
                    const isActionable =
                      b.status === 'Requested' || b.status === 'Traveler Countered';

                    return (
                      <div key={b.id} className="py-4 space-y-3 text-xs">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono-tabular font-semibold text-slate-900">
                                {b.id}
                              </span>
                              <span className="text-slate-400">·</span>
                              <span className="font-semibold text-sm text-slate-900">
                                {b.travelerName || 'Traveler Member'}
                              </span>
                              <span className="font-mono-tabular text-slate-600">
                                ({b.groupSize} pax · {b.durationDays || 2}D · {b.tripDate})
                              </span>
                              <span
                                className={`font-semibold ${
                                  b.status === 'Completed' || b.status === 'Confirmed'
                                    ? 'text-emerald-800'
                                    : b.status === 'Declined'
                                    ? 'text-red-700'
                                    : 'text-amber-800'
                                }`}
                              >
                                · {b.status}
                              </span>
                            </div>

                            <p className="text-slate-700">
                              Meetup: <span className="font-medium">{b.meetupLocation}</span> ·
                              Scope: <span className="font-medium">{b.packageType}</span> · Dial:{' '}
                              <a
                                href={`tel:${(b.travelerPhone || '+8801711000000').replace(
                                  /[^0-9+]/g,
                                  ''
                                )}`}
                                className="font-mono-tabular text-emerald-800 hover:underline"
                              >
                                {b.travelerPhone || '+880 1711-000000'}
                              </a>
                            </p>

                            {b.logisticsBreakdown && (
                              <p className="font-mono-tabular text-[11px] text-slate-600">
                                Breakdown: Guide ৳
                                {b.logisticsBreakdown.guideFeeBdt.toLocaleString('en-US')} + Transport
                                ৳{b.logisticsBreakdown.transportFeeBdt.toLocaleString('en-US')} +
                                Permits ৳
                                {b.logisticsBreakdown.permitAllowanceBdt.toLocaleString('en-US')} →
                                Net Guide ৳
                                {b.logisticsBreakdown.netGuideBdt.toLocaleString('en-US')}/day
                              </p>
                            )}
                          </div>

                          <div className="flex flex-col lg:items-end gap-2 shrink-0">
                            <div className="font-mono-tabular lg:text-right">
                              <p className="text-sm font-semibold text-slate-900">
                                ৳{effectiveFee.toLocaleString('en-US')}/day
                              </p>
                              <p className="text-[11px] text-emerald-800">
                                Net payout after 8% fee: ৳{estNet.toLocaleString('en-US')}/day
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setChatBookingId(b.id)}
                                className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-medium cursor-pointer"
                              >
                                Chat
                                {b.chatMessages && b.chatMessages.length > 0
                                  ? ` (${b.chatMessages.length})`
                                  : ''}
                              </button>

                              {isActionable && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => onUpdateGuideBookingStatus(b.id, 'Confirmed')}
                                    className="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white font-medium rounded-lg cursor-pointer"
                                  >
                                    Accept ৳{effectiveFee.toLocaleString('en-US')}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openCounterComposer(b)}
                                    className="px-3 py-1.5 bg-amber-50 border border-amber-300 hover:bg-amber-100 text-amber-900 font-medium rounded-lg cursor-pointer"
                                  >
                                    Negotiate Wage
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onUpdateGuideBookingStatus(b.id, 'Declined')}
                                    className="px-2.5 py-1.5 bg-white border border-slate-200 hover:bg-red-50 text-red-700 rounded-lg cursor-pointer"
                                  >
                                    Decline
                                  </button>
                                </>
                              )}

                              {b.status === 'Confirmed' && (
                                <button
                                  type="button"
                                  onClick={() => onUpdateGuideBookingStatus(b.id, 'Completed')}
                                  className="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white font-medium rounded-lg cursor-pointer"
                                >
                                  Complete &amp; Release Escrow
                                </button>
                              )}
                            </div>
                          </div>
                        </div>

                        {b.negotiationHistory && b.negotiationHistory.length > 0 && (
                          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1.5">
                            <p className="text-[11px] font-semibold text-slate-700">
                              Wage Negotiation Timeline
                            </p>
                            <div className="space-y-1">
                              {b.negotiationHistory.map((round, idx) => (
                                <p key={idx} className="text-[11px] text-slate-600">
                                  <span className="font-mono-tabular text-slate-400">
                                    [{round.timestamp}]
                                  </span>{' '}
                                  <span
                                    className={`font-semibold ${
                                      round.by === 'guide' ? 'text-emerald-800' : 'text-slate-900'
                                    }`}
                                  >
                                    {round.by === 'guide' ? 'You' : 'Traveler'} proposed ৳
                                    {round.amountBdt.toLocaleString('en-US')}/day:
                                  </span>{' '}
                                  {round.note}
                                </p>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* SUB-TAB B: OPEN TRAVELER LEADS (SEND GUIDE PROPOSALS TO TRAVELERS) */}
          {requestsSubTab === 'leads' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-xl font-semibold text-slate-900">
                    Open Traveler Trip Requests Board
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Travelers looking for verified Bangladesh guides. Pitch your daily wage,
                    4x4/boat transport inclusions, and meetup plan directly.
                  </p>
                </div>

                <select
                  aria-label="Filter leads by region"
                  value={leadDistrictFilter}
                  onChange={(e) => setLeadDistrictFilter(e.target.value)}
                  className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-800"
                >
                  <option value="All">All Regions ({openLeadsCount})</option>
                  <option value="Bandarban">Bandarban &amp; Thanchi</option>
                  <option value="Rangamati">Sajek &amp; Rangamati</option>
                  <option value="Sunamganj">Sunamganj &amp; Haor</option>
                  <option value="Sylhet">Sylhet &amp; Sreemangal</option>
                  <option value="Khulna">Sundarbans &amp; Khulna</option>
                  <option value="Cox">Cox’s Bazar &amp; Saint Martin’s</option>
                </select>
              </div>

              {filteredOpenLeads.length === 0 ? (
                <div className="p-10 text-center bg-slate-50 border border-slate-200 rounded-xl">
                  <p className="text-sm font-medium text-slate-800">
                    No open traveler trip posts match this region filter
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {filteredOpenLeads.map((lead) => {
                    const alreadyProposed = myBookings.find(
                      (b) => b.openRequestId === lead.id && b.status !== 'Declined'
                    );
                    return (
                      <article
                        key={lead.id}
                        className="p-5 bg-slate-50/70 border border-slate-200 rounded-xl flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-2.5 text-xs">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-mono-tabular text-[11px] text-emerald-800 font-semibold">
                                {lead.id} · {lead.district}
                              </p>
                              <h4 className="font-display text-lg font-semibold text-slate-900 mt-0.5">
                                {lead.destinationName}
                              </h4>
                              <p className="text-slate-600 mt-0.5">
                                Posted by{' '}
                                <span className="font-medium text-slate-900">
                                  {lead.travelerAlias}
                                </span>
                              </p>
                            </div>
                            <div className="text-right font-mono-tabular shrink-0">
                              <p className="text-sm font-semibold text-slate-900">
                                Budget ৳{lead.budgetDailyBdt.toLocaleString('en-US')}/day
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {lead.durationDays}D · {lead.groupSize} pax
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 text-[11px] text-slate-700">
                            <p>
                              Start Date:{' '}
                              <span className="font-mono-tabular font-semibold">
                                {lead.preferredDate}
                              </span>
                            </p>
                            <p>
                              Scope: <span className="font-semibold">{lead.packagePreference}</span>
                            </p>
                            <p className="col-span-2">
                              Meetup Gate: <span className="font-medium">{lead.meetupPoint}</span>
                            </p>
                          </div>

                          <p className="text-slate-600 leading-relaxed">{lead.notes}</p>
                        </div>

                        <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3 text-xs">
                          {alreadyProposed ? (
                            <>
                              <span className="font-medium text-emerald-800">
                                Proposal Sent (৳
                                {(
                                  alreadyProposed.counterFeeBdt ?? alreadyProposed.offeredFeeBdt
                                ).toLocaleString('en-US')}
                                /day · {alreadyProposed.status})
                              </span>
                              <button
                                type="button"
                                onClick={() => setRequestsSubTab('sent')}
                                className="px-3 py-1.5 bg-white border border-slate-200 text-slate-800 rounded-lg font-medium cursor-pointer"
                              >
                                View Pitch
                              </button>
                            </>
                          ) : (
                            <>
                              <span className="font-mono-tabular text-[11px] text-slate-500">
                                Est. Total ৳
                                {(lead.budgetDailyBdt * lead.durationDays).toLocaleString('en-US')}
                              </span>
                              <button
                                type="button"
                                onClick={() => openProposalComposer(lead)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-medium rounded-lg cursor-pointer"
                              >
                                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Send Proposal &amp; Quote</span>
                              </button>
                            </>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* SUB-TAB C: SENT PROPOSALS & MULTI-ROUND NEGOTIATIONS */}
          {requestsSubTab === 'sent' && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div>
                <h3 className="font-display text-xl font-semibold text-slate-900">
                  Sent Proposals &amp; Active Wage Negotiations
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Track guide proposals pitched to travelers and counter-offers currently in progress.
                </p>
              </div>

              {sentProposalBookings.length === 0 ? (
                <div className="p-10 text-center bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <p className="text-sm font-medium text-slate-800">
                    No outbound guide proposals or counter-negotiations yet
                  </p>
                  <button
                    type="button"
                    onClick={() => setRequestsSubTab('leads')}
                    className="px-4 py-2 text-xs font-medium text-white bg-emerald-800 rounded-lg cursor-pointer"
                  >
                    Browse Open Traveler Leads
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-200">
                  {sentProposalBookings.map((b) => {
                    const currentRate = b.counterFeeBdt ?? b.rateBdt;
                    return (
                      <div key={b.id} className="py-4 space-y-3 text-xs">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono-tabular font-semibold text-slate-900">
                                {b.id}
                              </span>
                              <span className="font-semibold text-sm text-slate-900">
                                {b.travelerName || 'Traveler'} · {b.district}
                              </span>
                              <span
                                className={`font-semibold ${
                                  b.status === 'Traveler Countered'
                                    ? 'text-amber-800'
                                    : b.status === 'Confirmed'
                                    ? 'text-emerald-800'
                                    : 'text-slate-700'
                                }`}
                              >
                                · {b.status}
                              </span>
                            </div>
                            <p className="text-slate-600">
                              {b.tripDate} ({b.durationDays || 2}D) · {b.groupSize} pax · Meetup:{' '}
                              {b.meetupLocation}
                            </p>
                            {b.counterNote && (
                              <p className="text-slate-700">Latest note: {b.counterNote}</p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <span className="font-mono-tabular text-sm font-semibold text-slate-900 mr-2">
                              ৳{currentRate.toLocaleString('en-US')}/day
                            </span>
                            <button
                              type="button"
                              onClick={() => setChatBookingId(b.id)}
                              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-medium cursor-pointer"
                            >
                              Chat
                            </button>
                            {b.status === 'Traveler Countered' && (
                              <button
                                type="button"
                                onClick={() => onUpdateGuideBookingStatus(b.id, 'Confirmed')}
                                className="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white font-medium rounded-lg cursor-pointer"
                              >
                                Accept Traveler Wage
                              </button>
                            )}
                            {b.status === 'Confirmed' && (
                              <button
                                type="button"
                                onClick={() => onUpdateGuideBookingStatus(b.id, 'Completed')}
                                className="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white font-medium rounded-lg cursor-pointer"
                              >
                                Complete &amp; Release Escrow
                              </button>
                            )}
                            {b.status !== 'Confirmed' &&
                              b.status !== 'Completed' &&
                              b.status !== 'Declined' && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => openCounterComposer(b)}
                                    className="px-3 py-1.5 bg-amber-50 border border-amber-300 hover:bg-amber-100 text-amber-900 font-medium rounded-lg cursor-pointer"
                                  >
                                    Update Quote
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onUpdateGuideBookingStatus(b.id, 'Declined')}
                                    className="px-2.5 py-1.5 bg-white border border-slate-200 hover:bg-red-50 text-red-700 rounded-lg cursor-pointer"
                                  >
                                    Withdraw
                                  </button>
                                </>
                              )}
                          </div>
                        </div>

                        {b.negotiationHistory && b.negotiationHistory.length > 0 && (
                          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1">
                            {b.negotiationHistory.map((r, i) => (
                              <p key={i} className="text-[11px] text-slate-600">
                                <span className="font-mono-tabular text-slate-400">
                                  [{r.timestamp}]
                                </span>{' '}
                                <strong className="text-slate-900">
                                  {r.by === 'guide' ? 'Guide' : 'Traveler'} · ৳
                                  {r.amountBdt.toLocaleString('en-US')}:
                                </strong>{' '}
                                {r.note}
                              </p>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: AVAILABILITY CALENDAR, BLOCKED DATES & RATE CARD BUILDER */}
      {activeTab === 'calendar' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Monthly Dispatch Calendar */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Tour Dispatch &amp; Blackout Calendar
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Click any open date to mark yourself Unavailable / Blocked ({blockedDatesSet.size}{' '}
                  blocked).
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    if (calMonth === 0) {
                      setCalMonth(11);
                      setCalYear((y) => y - 1);
                    } else {
                      setCalMonth((m) => m - 1);
                    }
                  }}
                  aria-label="Previous month"
                  className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-semibold text-slate-900 min-w-[110px] text-center">
                  {monthHeading}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (calMonth === 11) {
                      setCalMonth(0);
                      setCalYear((y) => y + 1);
                    } else {
                      setCalMonth((m) => m + 1);
                    }
                  }}
                  aria-label="Next month"
                  className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-medium text-slate-500">
              {WEEKDAY_LABELS.map((wd) => (
                <div key={wd} className="py-1">
                  {wd}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {calendarCells.map((iso, idx) => {
                if (!iso) return <div key={`blank-${idx}`} className="h-14" />;
                const dayNum = Number(iso.split('-')[2]);
                const confirmedTour = confirmedDatesMap.get(iso);
                const pendingTour = pendingDatesMap.get(iso);
                const isBlocked = blockedDatesSet.has(iso);

                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => handleToggleCalendarDate(iso)}
                    title={
                      confirmedTour
                        ? `Confirmed: ${confirmedTour.travelerName}`
                        : pendingTour
                        ? `Pending negotiation: ${pendingTour.travelerName}`
                        : isBlocked
                        ? 'Blocked (click to unblock)'
                        : 'Available (click to block)'
                    }
                    className={`h-14 p-1.5 rounded-lg border text-left flex flex-col justify-between transition-colors cursor-pointer ${
                      confirmedTour
                        ? 'bg-emerald-800 border-emerald-900 text-white'
                        : isBlocked
                        ? 'bg-slate-200 border-slate-300 text-slate-600'
                        : pendingTour
                        ? 'bg-amber-50 border-amber-300 text-amber-950'
                        : 'bg-white border-slate-200 hover:border-emerald-700 text-slate-900'
                    }`}
                  >
                    <span className="font-mono-tabular text-[11px] font-semibold">{dayNum}</span>
                    <span className="text-[10px] truncate">
                      {confirmedTour
                        ? 'Confirmed'
                        : isBlocked
                        ? 'Blocked'
                        : pendingTour
                        ? 'Pending'
                        : 'Open'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center gap-4 text-[11px] text-slate-600">
              <span>Emerald: Confirmed Tour</span>
              <span>Amber: Active Negotiation</span>
              <span>Slate: Blocked Unavailable</span>
              <span>White: Open for Hire</span>
            </div>
          </div>

          {/* Rate Card & Package Configurator */}
          <form
            onSubmit={handleSaveRates}
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4 text-xs"
          >
            <div className="flex items-start gap-2">
              <SlidersHorizontal className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Rate Card &amp; Escort Capacity
                </h3>
                <p className="text-slate-500 mt-0.5">
                  Published rates appear directly on the Verified Guides directory.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Guide Only / Day (৳)
                </label>
                <input
                  type="number"
                  min={500}
                  max={50000}
                  step={100}
                  required
                  value={dailyDraft}
                  onChange={(e) => setDailyDraft(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono-tabular text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Guide + Transport (৳)
                </label>
                <input
                  type="number"
                  min={500}
                  max={200000}
                  step={100}
                  required
                  value={packageDraft}
                  onChange={(e) => setPackageDraft(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono-tabular text-sm text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Bundled Transport Scope Label
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={160}
                value={packageLabelDraft}
                onChange={(e) => setPackageLabelDraft(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block font-medium text-slate-700 mb-1">Field Specialty</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={240}
                  value={specialtyDraft}
                  onChange={(e) => setSpecialtyDraft(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Max Group</label>
                <input
                  type="number"
                  min={1}
                  max={40}
                  required
                  value={maxGroupDraft}
                  onChange={(e) => setMaxGroupDraft(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono-tabular text-sm text-slate-900"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              {rateSavedNotice ? (
                <span className="font-medium text-emerald-800 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  Rate card &amp; profile synced
                </span>
              ) : (
                <span />
              )}
              <button
                type="submit"
                className="px-4 py-2 font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg cursor-pointer"
              >
                Save Rate Card
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 4: CHECKPOST MANIFEST GENERATOR, LIVE TRAIL CONDITIONS & FIELD SOS */}
      {activeTab === 'checklists' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Checkpost Manifest & Safety Checklist */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    Checkpost Roster &amp; Safety Procedures
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Prepare BGB / Army / Forest checkpost manifests before departure.
                  </p>
                </div>
                {confirmedUpcomingTours.length > 0 && (
                  <select
                    aria-label="Select confirmed tour for manifest"
                    value={selectedManifestTour?.id || ''}
                    onChange={(e) => setManifestBookingId(e.target.value)}
                    className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-900"
                  >
                    {confirmedUpcomingTours.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.id} · {t.travelerName} ({t.tripDate})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {selectedManifestTour ? (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900">
                      Ready-to-Submit Checkpost Manifest · {selectedManifestTour.id}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopyManifest()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white font-medium rounded-lg cursor-pointer"
                    >
                      {manifestCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Manifest Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Checkpost Manifest</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-slate-700 font-mono-tabular">
                    Lead: {selectedManifestTour.travelerName} ({selectedManifestTour.groupSize} pax)
                    · Gate: {selectedManifestTour.meetupLocation} · Guide NID:{' '}
                    {activeGuide.nidNumber} · Clearance: {activeGuide.policeClearanceId}
                  </p>
                </div>
              ) : (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600">
                  No confirmed tours assigned yet. Accept an incoming booking or traveler proposal to
                  auto-generate a BGB/Army checkpost roster manifest.
                </div>
              )}

              <div className="flex items-center justify-between text-xs pt-1">
                <span className="font-medium text-slate-600">
                  {Object.values(checkedProcedures).filter(Boolean).length} of{' '}
                  {CHECKPOST_PROCEDURES.length} pre-departure checks verified
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setCheckedProcedures({
                      'proc-nid': false,
                      'proc-convoy': false,
                      'proc-vessel': false,
                      'proc-lnt': false,
                    })
                  }
                  className="text-slate-500 hover:text-slate-800 underline cursor-pointer"
                >
                  Reset Checklist
                </button>
              </div>

              <div className="divide-y divide-slate-200">
                {CHECKPOST_PROCEDURES.map((proc) => {
                  const checked = Boolean(checkedProcedures[proc.id]);
                  return (
                    <label key={proc.id} className="py-3.5 flex items-start gap-3 cursor-pointer">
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

            {/* Report Live Trail Condition */}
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
                  required
                  minLength={4}
                  maxLength={400}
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

          {/* Field Emergency SOS Directory for Guides */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-red-700" aria-hidden="true" />
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Bangladesh Field Emergency &amp; Checkpost Hotlines
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              {EMERGENCY_CONTACTS.map((c) => (
                <div
                  key={c.id}
                  className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5"
                >
                  <p className="text-[11px] font-semibold text-slate-500">{c.region}</p>
                  <p className="font-semibold text-slate-900">{c.agency}</p>
                  <p className="text-slate-600">{c.locationNote}</p>
                  <a
                    href={`tel:${c.phone.replace(/[^0-9+]/g, '')}`}
                    className="inline-flex items-center gap-1.5 pt-1 font-mono-tabular font-semibold text-emerald-800 hover:underline"
                  >
                    <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Dial {c.phone}</span>
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: EARNINGS, FEE BREAKDOWN & INSTANT bKash/Nagad WITHDRAWALS */}
      {activeTab === 'payouts' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleInstantWithdraw}
              className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <div>
                <p className="text-xs text-slate-500">Real-Time Withdrawable Balance (92% Net)</p>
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
                    minLength={6}
                    maxLength={24}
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
                    max={Math.min(200000, Math.max(100, withdrawableBalanceBdt))}
                    required
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg font-mono-tabular text-sm font-semibold"
                  />
                </div>

                {withdrawableBalanceBdt < 100 && (
                  <p className="p-2.5 bg-amber-50 border border-amber-300 text-amber-900 rounded-lg font-medium">
                    Minimum withdrawal amount is ৳100 BDT. Complete an escort booking to add funds.
                  </p>
                )}

                {withdrawNotice && (
                  <p className="p-2.5 bg-emerald-50 border border-emerald-700 text-emerald-900 rounded-lg font-medium">
                    {withdrawNotice}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={withdrawableBalanceBdt < 100}
                  className="w-full py-2.5 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 disabled:bg-slate-300 rounded-lg cursor-pointer"
                >
                  Withdraw Instantly to {withdrawMethod}
                </button>
              </div>
            </form>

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
                    placeholder="Search ID, method, or district..."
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

              {(() => {
                const q = payoutSearch.trim().toLowerCase();
                const filteredWithdrawals = myWithdrawals.filter(
                  (w) =>
                    !q ||
                    w.id.toLowerCase().includes(q) ||
                    w.method.toLowerCase().includes(q) ||
                    w.accountNumber.toLowerCase().includes(q)
                );
                const filteredBookings = myBookings.filter(
                  (b) =>
                    !q ||
                    b.id.toLowerCase().includes(q) ||
                    b.district.toLowerCase().includes(q) ||
                    (b.travelerName || '').toLowerCase().includes(q)
                );
                return (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-slate-200 text-slate-500">
                        <tr>
                          <th className="py-2.5 pr-4 font-medium">Reference</th>
                          <th className="py-2.5 pr-4 font-medium">Details</th>
                          <th className="py-2.5 pr-4 font-medium text-right">Net Amount</th>
                          <th className="py-2.5 font-medium text-right">State</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {filteredWithdrawals.map((w) => (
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
                        {filteredBookings.map((b) => (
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
                        {filteredWithdrawals.length === 0 && filteredBookings.length === 0 && (
                          <tr>
                            <td colSpan={4} className="py-8 text-center text-slate-500">
                              No ledger entries match this search filter.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: LOCAL Q&A ADVISORY DESK */}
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
            {communityPosts.filter((p) => !p.flagged).length === 0 ? (
              <div className="p-8 text-center bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-500">
                No active traveler questions in the Q&amp;A queue right now.
              </div>
            ) : (
              communityPosts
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

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const text = (qaDrafts[post.id] ?? '').trim();
                        if (text.length < 2) return;
                        onAddReply(post.id, text);
                        setQaDrafts((prev) => ({ ...prev, [post.id]: '' }));
                      }}
                      className="flex items-center gap-2"
                    >
                      <input
                        type="text"
                        required
                        minLength={2}
                        maxLength={500}
                        value={qaDrafts[post.id] ?? ''}
                        onChange={(e) =>
                          setQaDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                        }
                        placeholder={`Reply as ${activeGuide.name}...`}
                        className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs"
                      />
                      <button
                        type="submit"
                        className="px-3 py-1.5 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg cursor-pointer"
                      >
                        Post Guide Reply
                      </button>
                    </form>
                  </div>
                ))
            )}
          </div>
        </div>
      )}

      {/* UNIFIED WAGE NEGOTIATION & OUTBOUND PROPOSAL MODAL */}
      {(proposalLead || counterTarget) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => {
            setProposalLead(null);
            setCounterTarget(null);
          }}
        >
          <div
            className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between pb-3 border-b border-slate-200">
              <div>
                <p className="text-xs font-semibold text-emerald-800 font-mono-tabular">
                  {proposalLead
                    ? `Send Guide Proposal · ${proposalLead.id}`
                    : `Wage Counter-Offer · ${counterTarget?.id}`}
                </p>
                <h4 className="font-display text-lg font-semibold text-slate-900 mt-0.5">
                  {proposalLead
                    ? `Pitch to ${proposalLead.travelerAlias}`
                    : `Negotiate Wage with ${counterTarget?.travelerName || 'Traveler'}`}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => {
                  setProposalLead(null);
                  setCounterTarget(null);
                }}
                aria-label="Close wage composer"
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg border border-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmWageComposer} className="space-y-4 text-xs">
              {proposalLead ? (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-slate-700">
                  <p className="font-semibold text-slate-900">{proposalLead.destinationName}</p>
                  <p>
                    Traveler Budget:{' '}
                    <span className="font-mono-tabular font-semibold">
                      ৳{proposalLead.budgetDailyBdt.toLocaleString('en-US')}/day
                    </span>{' '}
                    · {proposalLead.durationDays} days · {proposalLead.groupSize} travelers
                  </p>
                </div>
              ) : (
                counterTarget && (
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-slate-700">
                    <p>
                      Current Traveler Offer:{' '}
                      <span className="font-mono-tabular font-semibold text-slate-900">
                        ৳
                        {(
                          counterTarget.counterFeeBdt ?? counterTarget.offeredFeeBdt
                        ).toLocaleString('en-US')}
                        /day
                      </span>{' '}
                      · {counterTarget.groupSize} travelers · {counterTarget.meetupLocation}
                    </p>
                  </div>
                )
              )}

              {/* Itemized Wage & Field Logistics Calculator */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Guide Daily Wage (৳)
                  </label>
                  <input
                    type="number"
                    min={500}
                    max={50000}
                    step={100}
                    required
                    value={wageGuideFee}
                    onChange={(e) =>
                      setWageGuideFee(Math.min(50000, Math.max(500, Number(e.target.value) || 0)))
                    }
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg font-mono-tabular text-sm font-semibold"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    4x4 / Boat Transit (৳)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100000}
                    step={100}
                    value={wageTransportFee}
                    onChange={(e) =>
                      setWageTransportFee(Math.min(100000, Math.max(0, Number(e.target.value) || 0)))
                    }
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg font-mono-tabular text-sm"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Permit &amp; Porter (৳)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50000}
                    step={50}
                    value={wagePermitFee}
                    onChange={(e) =>
                      setWagePermitFee(Math.min(50000, Math.max(0, Number(e.target.value) || 0)))
                    }
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg font-mono-tabular text-sm"
                  />
                </div>
              </div>

              {/* Net Take-Home Breakdown */}
              <div className="p-3.5 bg-emerald-50 border border-emerald-700/30 rounded-xl space-y-1.5 font-mono-tabular">
                <div className="flex justify-between text-slate-700">
                  <span>Total Daily Quote to Traveler:</span>
                  <span className="font-semibold text-slate-900">
                    ৳{liveBreakdown.totalQuoteBdt.toLocaleString('en-US')}/day
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Platform Fee (8%):</span>
                  <span>-৳{liveBreakdown.platformFeeBdt.toLocaleString('en-US')}/day</span>
                </div>
                <div className="flex justify-between text-emerald-900 font-semibold pt-1 border-t border-emerald-700/20">
                  <span>Your Net Take-Home / Day:</span>
                  <span>৳{liveBreakdown.netGuideBdt.toLocaleString('en-US')}/day</span>
                </div>
                {proposalLead && (
                  <div className="flex justify-between text-emerald-800 text-[11px]">
                    <span>Est. {proposalLead.durationDays}-Day Net Payout:</span>
                    <span>
                      ৳
                      {(liveBreakdown.netGuideBdt * proposalLead.durationDays).toLocaleString(
                        'en-US'
                      )}
                    </span>
                  </div>
                )}
              </div>

              {proposalLead && (
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Proposed Checkpost / Ghat Meetup Point
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={160}
                    value={proposalMeetupDraft}
                    onChange={(e) => setProposalMeetupDraft(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Pitch Note / Included Logistics
                </label>
                <textarea
                  rows={2}
                  required
                  minLength={2}
                  maxLength={240}
                  value={wageNoteDraft}
                  onChange={(e) => setWageNoteDraft(e.target.value)}
                  placeholder="Describe what transport, boat fare, or checkpost support is included..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setProposalLead(null);
                    setCounterTarget(null);
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-medium rounded-lg cursor-pointer"
                >
                  {proposalLead ? 'Send Proposal to Traveler' : 'Send Wage Counter-Offer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PERSISTED TRAVELER CHAT MODAL */}
      {activeChatBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setChatBookingId(null)}
        >
          <div
            className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <p className="text-xs text-slate-500 font-mono-tabular">
                  {activeChatBooking.id} · {activeChatBooking.meetupLocation}
                </p>
                <h4 className="font-display text-lg font-semibold text-slate-900">
                  Chat with {activeChatBooking.travelerName || 'Traveler'}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setChatBookingId(null)}
                aria-label="Close chat"
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg border border-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="h-52 overflow-y-auto bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2 text-xs">
              {(activeChatBooking.chatMessages && activeChatBooking.chatMessages.length > 0
                ? activeChatBooking.chatMessages
                : [
                    {
                      sender: activeChatBooking.travelerName || 'Traveler',
                      role: 'traveler' as const,
                      text: `Hello ${activeGuide.name}, discussing trip details for ${activeChatBooking.meetupLocation} on ${activeChatBooking.tripDate}.`,
                      timestamp: 'Now',
                    },
                  ]
              ).map((m, idx) => (
                <div
                  key={idx}
                  className={`p-2.5 rounded-lg ${
                    m.role === 'guide'
                      ? 'bg-emerald-800 text-white ml-8'
                      : 'bg-white border border-slate-200 text-slate-800 mr-8'
                  }`}
                >
                  <p className="font-semibold text-[11px] opacity-80">
                    {m.sender} · {m.timestamp}
                  </p>
                  <p className="mt-0.5">{m.text}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendChat} className="flex items-center gap-2">
              <input
                type="text"
                required
                minLength={1}
                maxLength={300}
                value={chatDraft}
                onChange={(e) => setChatDraft(e.target.value)}
                placeholder="Write convoy, ghat timing, or wage notes..."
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
