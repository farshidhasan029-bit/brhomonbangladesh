import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import {
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { DESTINATIONS, Destination } from './data/destinations';
import {
  AdminAuditEntry,
  CommunityPost,
  GUIDES,
  GuideWithdrawal,
  INITIAL_COMMUNITY_POSTS,
  INITIAL_OPEN_TRAVELER_REQUESTS,
  INITIAL_TRIP_QUOTES,
  OpenTravelerRequest,
  STAYS,
  StayListing,
  TourGuide,
  TripQuoteRequest,
  WEATHER_ALERTS,
  WeatherAlert,
} from './data/bangladeshPlatformData';
import { Lang, TRANSLATIONS } from './i18n/translations';
import { useOnlineStatus } from './hooks/usePWA';
import { auth, BOOTSTRAPPED_ADMIN_EMAIL } from './firebase';
import {
  AccountRole,
  BackendSessionInfo,
  createCommunityPostInDb,
  createGuideBookingInDb,
  createOpenTourRequestInDb,
  createStayBookingInDb,
  createTripQuoteInDb,
  createWithdrawalInDb,
  deleteCommunityPostInDb,
  loadUserAccountProfile,
  publishAlertInDb,
  registerGuideInDb,
  removeAlertInDb,
  saveUserAccountProfile,
  seedInitialDatabaseCatalogIfAdmin,
  SignedVoucherStamp,
  signVoucherOnServer,
  subscribeAuditLogs,
  subscribeCommunityPosts,
  subscribeDestinationConditions,
  subscribeGuideBookings,
  subscribeOpenTourRequests,
  subscribePublicAndUserGuides,
  subscribeStayBookings,
  subscribeStays,
  subscribeTripQuotes,
  subscribeWeatherAlerts,
  subscribeWithdrawals,
  toggleUrgentAlertInDb,
  updateCommunityPostInDb,
  updateDestinationLiveConditionInDb,
  updateGuideBookingInDb,
  updateGuideInDb,
  updateOpenTourRequestStatusInDb,
  updateStayBookingInDb,
  updateStayInDb,
  updateTripQuoteStatusInDb,
  upsertDestinationConditionInDb,
  UserAccountProfile,
  verifyBackendSession,
  writeAuditLogInDb,
} from './services/firestoreSync';
import { DashboardRole, Header, HomeSection } from './components/Header';
import { AccessRestrictedGuard } from './components/AccessRestrictedGuard';
import { AuthAccountModal } from './components/AuthAccountModal';
import { PendingGuideApplication, PortalAuthView } from './components/PortalAuthView';
import { DestinationModal } from './components/DestinationModal';
import { OfflineVaultModal } from './components/OfflineVaultModal';
import { WebsiteFeatureGuideModal } from './components/WebsiteFeatureGuideModal';
import { SavedStayBooking } from './components/StaysSection';
import {
  BookingChatMessage,
  GuideBookingStatus,
  LogisticsBreakdown,
  NegotiationRound,
  SavedGuideBooking,
} from './components/GuidesSection';
import { TravelerDashboard } from './components/dashboards/TravelerDashboard';
import { GuideTab, TourGuideDashboard } from './components/dashboards/TourGuideDashboard';
import { AdminTab, AdminDashboard } from './components/dashboards/AdminDashboard';

const INITIAL_STAY_BOOKINGS: SavedStayBooking[] = [
  {
    id: 'STY-74210',
    stayName: 'Meghpunji Timber Ridge Cottages',
    location: 'Ruilui Para, Sajek · Rangamati',
    checkInDate: '2026-12-20',
    nights: 2,
    includeMeals: true,
    paymentMethod: 'bKash',
    advancePaidBdt: 4280,
    totalBdt: 10700,
    transactionId: 'TXN-BK829104',
    walletMasked: '0171****412',
    voucherCode: 'VCH-7421',
    auditStatus: 'Pending Audit',
    status: 'Confirmed',
  },
  {
    id: 'STY-69815',
    stayName: 'Palki Heritage Wooden Houseboat',
    location: 'Tahirpur Ghat, Tanguar Haor · Sunamganj',
    checkInDate: '2026-12-24',
    nights: 2,
    includeMeals: true,
    paymentMethod: 'Nagad',
    advancePaidBdt: 4725,
    totalBdt: 15750,
    transactionId: 'TXN-NG510392',
    walletMasked: '0181****805',
    voucherCode: 'VCH-6981',
    auditStatus: 'Verified TXN',
    status: 'Confirmed',
  },
];

const INITIAL_GUIDE_BOOKINGS: SavedGuideBooking[] = [
  {
    id: 'GDE-61045',
    guideId: 'guide-kyaw',
    guideName: 'Kyaw Shwe Marma',
    travelerName: 'Farhana Rahman',
    travelerPhone: '+880 1712-908421',
    tripDate: '2026-12-22',
    groupSize: 6,
    meetupLocation: 'Thanchi BGB Checkpost',
    district: 'Bandarban (Thanchi & Keokradong)',
    phone: '+880 1819-442108',
    packageType: 'Guide + 4x4 Chander Gari + Remakri Boat',
    offeredFeeBdt: 8200,
    rateBdt: 8200,
    voucherCode: 'VCH-G610',
    status: 'Requested',
  },
  {
    id: 'GDE-58912',
    guideId: 'guide-kyaw',
    guideName: 'Kyaw Shwe Marma',
    travelerName: 'Tanvir Ahmed',
    travelerPhone: '+880 1911-334910',
    tripDate: '2026-12-15',
    groupSize: 4,
    meetupLocation: 'Ruma Bazar Jeep Ghat',
    district: 'Bandarban (Thanchi & Keokradong)',
    phone: '+880 1819-442108',
    packageType: 'Guide Only',
    offeredFeeBdt: 1500,
    rateBdt: 1500,
    voucherCode: 'VCH-G589',
    status: 'Confirmed',
  },
];

function usePersistentState<T>(
  key: string,
  initialValue: T
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [state, setState] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) {
        return JSON.parse(raw) as T;
      }
    } catch {
      // Fallback to initial value when storage is unavailable
    }
    return initialValue;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // Ignore quota errors in restricted browsing modes
    }
  }, [key, state]);

  return [state, setState];
}

function getPortalFromPath(): DashboardRole {
  if (typeof window === 'undefined') return 'traveler';
  const path = window.location.pathname.toLowerCase();
  if (path.startsWith('/guide')) return 'guide';
  if (path.startsWith('/admin')) return 'admin';
  return 'traveler';
}

function getPathForPortal(portal: DashboardRole): string {
  if (portal === 'guide') return '/guide';
  if (portal === 'admin') return '/admin';
  return '/';
}

export default function App() {
  const isOnline = useOnlineStatus();
  const [lang, setLang] = usePersistentState<Lang>('brhomonbd_lang_v1', 'en');
  const [activeDashboard, setActiveDashboard] = useState<DashboardRole>(() => getPortalFromPath());
  const [showTravelerLoginPage, setShowTravelerLoginPage] = useState(false);
  const [authModalPortal, setAuthModalPortal] = useState<DashboardRole>('traveler');
  const [activeGuideId, setActiveGuideId] = usePersistentState<string>(
    'brhomonbd_active_guide_v1',
    'guide-kyaw'
  );

  // Firebase Auth & Cloud Backend Session State
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserAccountProfile | null>(null);
  const [backendSession, setBackendSession] = useState<BackendSessionInfo | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [featureGuideOpen, setFeatureGuideOpen] = useState(false);
  const dbSeededRef = useRef(false);

  // Shared live platform state synced across Traveler, Tour Guide & Admin dashboards
  const [destinations, setDestinations] = usePersistentState<Destination[]>(
    'brhomonbd_destinations_v4',
    DESTINATIONS
  );

  useEffect(() => {
    setDestinations((prev) =>
      DESTINATIONS.map((d) => {
        const found = prev.find((p) => p.id === d.id);
        return found
          ? {
              ...d,
              image: found.image || d.image,
              liveCondition: found.liveCondition || d.liveCondition,
              crowdMeter: found.crowdMeter || d.crowdMeter,
              permitRules:
                found.permitRules && found.permitRules.length > 0
                  ? found.permitRules
                  : d.permitRules,
            }
          : d;
      })
    );
  }, []);
  const [selectedTripIds, setSelectedTripIds] = usePersistentState<string[]>(
    'brhomonbd_selected_trips_v1',
    ['sajek-valley', 'tanguar-haor']
  );
  const [stays, setStays] = usePersistentState<StayListing[]>('brhomonbd_stays_v3', STAYS);
  const [guides, setGuides] = usePersistentState<TourGuide[]>('brhomonbd_guides_v3', GUIDES);
  const [stayBookings, setStayBookings] = usePersistentState<SavedStayBooking[]>(
    'brhomonbd_stay_bookings_v3',
    INITIAL_STAY_BOOKINGS
  );
  const [guideBookings, setGuideBookings] = usePersistentState<SavedGuideBooking[]>(
    'brhomonbd_guide_bookings_v3',
    INITIAL_GUIDE_BOOKINGS
  );
  const [openTourRequests, setOpenTourRequests] = usePersistentState<OpenTravelerRequest[]>(
    'brhomonbd_open_tour_requests_v1',
    INITIAL_OPEN_TRAVELER_REQUESTS
  );
  const [guideWithdrawals, setGuideWithdrawals] = usePersistentState<GuideWithdrawal[]>(
    'brhomonbd_guide_withdrawals_v1',
    []
  );
  const [tripQuotes, setTripQuotes] = usePersistentState<TripQuoteRequest[]>(
    'brhomonbd_trip_quotes_v1',
    INITIAL_TRIP_QUOTES
  );
  const [savedOfflineRoutes, setSavedOfflineRoutes] = usePersistentState<string[]>(
    'brhomonbd_offline_routes_v1',
    []
  );
  const [weatherAlerts, setWeatherAlerts] = usePersistentState<WeatherAlert[]>(
    'brhomonbd_weather_alerts_v2',
    WEATHER_ALERTS
  );
  const [communityPosts, setCommunityPosts] = usePersistentState<CommunityPost[]>(
    'brhomonbd_community_posts_v1',
    INITIAL_COMMUNITY_POSTS
  );
  const [auditLog, setAuditLog] = usePersistentState<AdminAuditEntry[]>(
    'brhomonbd_admin_audit_v1',
    []
  );

  const [activeModalDest, setActiveModalDest] = useState<Destination | null>(null);
  const [vaultOpen, setVaultOpen] = useState(false);
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [activeSection, setActiveSection] = useState<HomeSection>('top');
  const [navCommand, setNavCommand] = useState<{ section: HomeSection; seq: number } | null>(null);

  // Tab controllers for isolated Tour Guide & Admin portals
  const [guideTab, setGuideTab] = useState<GuideTab>('overview');
  const [adminTab, setAdminTab] = useState<AdminTab>('overview');
  const [adminActionFeedback, setAdminActionFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [guideActionFeedback, setGuideActionFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const isVerifiedSession = Boolean(firebaseUser?.emailVerified);
  const isBootstrappedAdmin =
    isVerifiedSession && firebaseUser?.email === BOOTSTRAPPED_ADMIN_EMAIL;

  // Strict role resolution
  const effectiveRole: AccountRole | 'guest' = !firebaseUser
    ? 'guest'
    : isBootstrappedAdmin || userProfile?.role === 'admin'
    ? 'admin'
    : userProfile?.role === 'guide'
    ? 'guide'
    : 'traveler';

  const boundGuide = guides.find(
    (g) =>
      (userProfile?.guideId && g.id === userProfile.guideId) ||
      (firebaseUser?.uid && (g as TourGuide & { ownerUid?: string }).ownerUid === firebaseUser.uid)
  );
  const effectiveGuideId =
    effectiveRole === 'guide' && boundGuide ? boundGuide.id : activeGuideId;
  const isAccountBoundGuide = Boolean(effectiveRole === 'guide' && boundGuide);

  const navigateToPortal = (portal: DashboardRole) => {
    setActiveDashboard(portal);
    setShowTravelerLoginPage(false);
    setAuthModalPortal(portal);
    const nextPath = getPathForPortal(portal);
    if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
      window.history.pushState(null, '', nextPath);
    }
  };

  useEffect(() => {
    const onPopState = () => {
      setActiveDashboard(getPortalFromPath());
      setShowTravelerLoginPage(false);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Strict role binding: automatically routes verified users into their authorized portal
  useEffect(() => {
    if (effectiveRole === 'guest') return;
    const target: DashboardRole =
      effectiveRole === 'admin' ? 'admin' : effectiveRole === 'guide' ? 'guide' : 'traveler';
    setActiveDashboard(target);
    setShowTravelerLoginPage(false);
    const targetPath = getPathForPortal(target);
    if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
      window.history.replaceState(null, '', targetPath);
    }
  }, [effectiveRole]);

  // Authorization check for activeDashboard
  const isAuthorizedForDashboard = (dashboard: DashboardRole): boolean => {
    if (dashboard === 'traveler') {
      return effectiveRole === 'traveler' || effectiveRole === 'guest';
    }
    if (dashboard === 'guide') {
      return effectiveRole === 'guide';
    }
    if (dashboard === 'admin') {
      return effectiveRole === 'admin';
    }
    return false;
  };

  const handleNavigateHome = (section: HomeSection) => {
    if (effectiveRole === 'guide') {
      setGuideTab('overview');
      return;
    }
    if (effectiveRole === 'admin') {
      setAdminTab('overview');
      return;
    }
    navigateToPortal('traveler');
    setActiveSection(section);
    setNavCommand((prev) => ({ section, seq: (prev?.seq ?? 0) + 1 }));
  };

  const handleOpenAccountOrPortalLogin = (portal?: DashboardRole) => {
    const targetPortal = portal || activeDashboard;
    if (effectiveRole === 'guest') {
      if (targetPortal === 'traveler') {
        navigateToPortal('traveler');
        setShowTravelerLoginPage(true);
      } else {
        navigateToPortal(targetPortal);
      }
      return;
    }
    setAuthModalPortal(targetPortal);
    setAuthModalOpen(true);
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setUserProfile(null);
      setBackendSession(null);
      setShowTravelerLoginPage(false);
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  useEffect(() => {
    const handleQuota = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  // Listen to Firebase Auth state & verify ID token against Express backend
  useEffect(() => {
    let active = true;
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!active) return;
      setFirebaseUser(user);

      if (!user) {
        setUserProfile(null);
        setBackendSession(null);
        return;
      }

      if (user.emailVerified) {
        try {
          const idToken = await user.getIdToken();
          const [sessionInfo, loadedProfile] = await Promise.all([
            verifyBackendSession(idToken).catch(() => null),
            loadUserAccountProfile(user.uid).catch(() => null),
          ]);
          if (!active) return;
          setBackendSession(sessionInfo);
          setUserProfile(loadedProfile);

          if (loadedProfile?.role === 'guide' && loadedProfile.guideId) {
            setActiveGuideId(loadedProfile.guideId);
          }

          if (user.email === BOOTSTRAPPED_ADMIN_EMAIL && !dbSeededRef.current) {
            dbSeededRef.current = true;
            try {
              await seedInitialDatabaseCatalogIfAdmin({
                adminUid: user.uid,
                guides: GUIDES,
                stays: STAYS,
                weatherAlerts: WEATHER_ALERTS,
                destinations: DESTINATIONS,
                communityPosts: INITIAL_COMMUNITY_POSTS,
                stayBookings: INITIAL_STAY_BOOKINGS,
                guideBookings: INITIAL_GUIDE_BOOKINGS,
                openTourRequests: INITIAL_OPEN_TRAVELER_REQUESTS,
                tripQuotes: INITIAL_TRIP_QUOTES,
              });
            } catch (seedErr) {
              console.error('Catalog seed skipped or failed:', seedErr);
            }
          }
        } catch (err) {
          console.error('Auth session initialization error:', err);
        }
      } else {
        setBackendSession(null);
        setUserProfile(null);
      }
    });

    return () => {
      active = false;
      unsub();
    };
  }, [setActiveGuideId]);

  // Public real-time Firestore catalog feeds
  useEffect(() => {
    const uid = isVerifiedSession && firebaseUser ? firebaseUser.uid : null;

    const unsubGuides = subscribePublicAndUserGuides(uid, isBootstrappedAdmin, (rows) => {
      if (rows.length > 0 || isBootstrappedAdmin) {
        setGuides(rows);
      }
    });

    const unsubStays = subscribeStays(isBootstrappedAdmin, (rows) => {
      if (rows.length > 0 || isBootstrappedAdmin) {
        setStays(rows);
      }
    });

    const unsubAlerts = subscribeWeatherAlerts((rows) => {
      if (rows.length > 0 || isBootstrappedAdmin) {
        setWeatherAlerts(rows);
      }
    });

    const unsubPosts = subscribeCommunityPosts(isBootstrappedAdmin, (rows) => {
      if (rows.length > 0 || isBootstrappedAdmin) {
        setCommunityPosts(rows);
      }
    });

    const unsubOpenRequests = subscribeOpenTourRequests(uid, isBootstrappedAdmin, (rows) => {
      if (rows.length > 0 || isBootstrappedAdmin) {
        setOpenTourRequests(rows);
      }
    });

    const unsubDestConditions = subscribeDestinationConditions((patches) => {
      if (patches.length === 0) return;
      setDestinations((prev) =>
        prev.map((d) => {
          const match = patches.find((p) => p.id === d.id);
          return match
            ? {
                ...d,
                liveCondition: match.liveCondition,
                crowdMeter: match.crowdMeter,
                permitRules:
                  match.permitRules && match.permitRules.length > 0
                    ? match.permitRules
                    : d.permitRules,
              }
            : d;
        })
      );
    });

    return () => {
      unsubGuides();
      unsubStays();
      unsubAlerts();
      unsubPosts();
      unsubOpenRequests();
      unsubDestConditions();
    };
  }, [
    firebaseUser,
    isVerifiedSession,
    isBootstrappedAdmin,
    setGuides,
    setStays,
    setWeatherAlerts,
    setCommunityPosts,
    setOpenTourRequests,
    setDestinations,
  ]);

  // Private & role-scoped Firestore subscriptions when signed in with verified email
  useEffect(() => {
    if (!firebaseUser || !isVerifiedSession) {
      return;
    }

    const uid = firebaseUser.uid;
    const unsubStayBookings = subscribeStayBookings(uid, isBootstrappedAdmin, (rows) => {
      if (rows.length > 0 || isBootstrappedAdmin) {
        setStayBookings(rows);
      }
    });

    const unsubGuideBookings = subscribeGuideBookings(uid, isBootstrappedAdmin, (rows) => {
      if (rows.length > 0 || isBootstrappedAdmin) {
        setGuideBookings(rows);
      }
    });

    const unsubQuotes = subscribeTripQuotes(uid, isBootstrappedAdmin, (rows) => {
      if (rows.length > 0 || isBootstrappedAdmin) {
        setTripQuotes(rows);
      }
    });

    const unsubWithdrawals = subscribeWithdrawals(uid, isBootstrappedAdmin, (rows) => {
      setGuideWithdrawals(rows);
    });

    const unsubAudit = isBootstrappedAdmin
      ? subscribeAuditLogs((rows) => {
          if (rows.length > 0) {
            setAuditLog(rows);
          }
        })
      : () => {};

    return () => {
      unsubStayBookings();
      unsubGuideBookings();
      unsubQuotes();
      unsubWithdrawals();
      unsubAudit();
    };
  }, [
    firebaseUser,
    isVerifiedSession,
    isBootstrappedAdmin,
    setStayBookings,
    setGuideBookings,
    setTripQuotes,
    setGuideWithdrawals,
    setAuditLog,
  ]);

  const t = TRANSLATIONS[lang];

  const reportAdminResult = (type: 'success' | 'error', message: string) => {
    setAdminActionFeedback({ type, message });
    window.setTimeout(() => {
      setAdminActionFeedback((curr) => (curr?.message === message ? null : curr));
    }, 3500);
  };

  const reportGuideResult = (type: 'success' | 'error', message: string) => {
    setGuideActionFeedback({ type, message });
    window.setTimeout(() => {
      setGuideActionFeedback((curr) => (curr?.message === message ? null : curr));
    }, 4000);
  };

  const appendAudit = (actor: string, action: string, target: string) => {
    const entry: AdminAuditEntry = {
      id: `aud-${Date.now()}`,
      actor,
      action,
      target,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setAuditLog((prev) => [entry, ...prev.slice(0, 29)]);
    if (effectiveRole === 'admin' && firebaseUser) {
      void writeAuditLogInDb(firebaseUser.uid, entry).catch((err) =>
        console.error('Audit DB write error:', err)
      );
    }
  };

  // Traveler & Shared Handlers
  const handleToggleTrip = (id: string) => {
    setSelectedTripIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBookExpedition = (id: string) => {
    setSelectedTripIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setActiveModalDest(null);
    setActiveDashboard('traveler');
  };

  const handleSaveOfflineRoute = (summary: string) => {
    setSavedOfflineRoutes((prev) => (prev.includes(summary) ? prev : [summary, ...prev]));
  };

  const handleConfirmStayBooking = (booking: SavedStayBooking) => {
    setStayBookings((prev) => [booking, ...prev]);
    appendAudit('Traveler', 'Stay Advance Paid', `${booking.stayName} (${booking.transactionId})`);
    if (isVerifiedSession && firebaseUser) {
      void createStayBookingInDb(firebaseUser.uid, booking).catch((err) =>
        console.error('Stay booking DB save error:', err)
      );
    }
  };

  const handleBookGuide = (booking: SavedGuideBooking) => {
    const selectedGuide = guides.find((g) => g.id === booking.guideId) as
      | (TourGuide & { ownerUid?: string })
      | undefined;
    const enrichedBooking: SavedGuideBooking = {
      ...booking,
      travelerName:
        booking.travelerName ||
        userProfile?.displayName ||
        firebaseUser?.displayName ||
        'Traveler Member',
      travelerPhone: booking.travelerPhone || userProfile?.phone || '+880 1700-000000',
    };
    setGuideBookings((prev) => [enrichedBooking, ...prev]);
    appendAudit('Traveler', 'Guide Requested', `${enrichedBooking.guideName} (${enrichedBooking.id})`);
    if (isVerifiedSession && firebaseUser) {
      void createGuideBookingInDb(firebaseUser.uid, {
        ...enrichedBooking,
        guideOwnerUid: selectedGuide?.ownerUid || firebaseUser.uid,
      }).catch((err) => console.error('Guide booking DB save error:', err));
    }
  };

  const handleAcceptGuideCounter = (bookingId: string) => {
    const existing = guideBookings.find((b) => b.id === bookingId);
    const nextRate = existing?.counterFeeBdt ?? existing?.rateBdt ?? 1500;
    const acceptedRound: NegotiationRound = {
      by: 'traveler',
      amountBdt: nextRate,
      note: 'Traveler accepted wage terms',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    const nextHistory: NegotiationRound[] = [...(existing?.negotiationHistory ?? []), acceptedRound].slice(-20);

    setGuideBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              rateBdt: nextRate,
              status: 'Confirmed',
              negotiationHistory: nextHistory,
            }
          : b
      )
    );
    if (existing?.openRequestId) {
      setOpenTourRequests((prev) =>
        prev.map((r) => (r.id === existing.openRequestId ? { ...r, status: 'Matched' } : r))
      );
      const openReq = openTourRequests.find((r) => r.id === existing.openRequestId);
      if (
        isVerifiedSession &&
        firebaseUser &&
        (isBootstrappedAdmin || openReq?.userId === firebaseUser.uid)
      ) {
        void updateOpenTourRequestStatusInDb(existing.openRequestId, 'Matched').catch((err) =>
          console.error('Open request matched DB error:', err)
        );
      }
    }
    appendAudit('Traveler', 'Accepted Guide Wage Proposal', bookingId);
    if (isVerifiedSession && firebaseUser) {
      void updateGuideBookingInDb(bookingId, {
        status: 'Confirmed',
        rateBdt: nextRate,
        negotiationHistory: nextHistory,
      }).catch((err) => console.error('Accept counter DB error:', err));
    }
  };

  const handleTravelerCounterGuide = (
    bookingId: string,
    counterFeeBdt: number,
    note: string
  ) => {
    const existing = guideBookings.find((b) => b.id === bookingId) as
      | (SavedGuideBooking & { userId?: string; guideOwnerUid?: string })
      | undefined;
    const nextRound: NegotiationRound = {
      by: 'traveler',
      amountBdt: counterFeeBdt,
      note,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    const nextHistory: NegotiationRound[] = [...(existing?.negotiationHistory ?? []), nextRound].slice(-20);

    setGuideBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              offeredFeeBdt: counterFeeBdt,
              counterFeeBdt,
              counterNote: note,
              status: 'Traveler Countered',
              negotiationHistory: nextHistory,
            }
          : b
      )
    );
    appendAudit('Traveler', `Sent Counter-Wage ৳${counterFeeBdt}`, bookingId);
    if (
      isVerifiedSession &&
      firebaseUser &&
      (isBootstrappedAdmin || existing?.userId === firebaseUser.uid)
    ) {
      void updateGuideBookingInDb(bookingId, {
        status: 'Traveler Countered',
        offeredFeeBdt: counterFeeBdt,
        counterFeeBdt,
        counterNote: note,
        negotiationHistory: nextHistory,
      }).catch((err) => console.error('Traveler counter DB error:', err));
    }
  };

  const handleDeclineGuideBooking = (bookingId: string) => {
    const existing = guideBookings.find((b) => b.id === bookingId) as
      | (SavedGuideBooking & { userId?: string; guideOwnerUid?: string })
      | undefined;
    setGuideBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: 'Declined' } : b))
    );
    appendAudit('Traveler', 'Declined Guide Proposal', bookingId);
    if (
      isVerifiedSession &&
      firebaseUser &&
      (isBootstrappedAdmin ||
        existing?.userId === firebaseUser.uid ||
        existing?.guideOwnerUid === firebaseUser.uid)
    ) {
      void updateGuideBookingInDb(bookingId, { status: 'Declined' }).catch((err) =>
        console.error('Decline guide booking DB error:', err)
      );
    }
  };

  const handleCreateOpenRequest = (req: OpenTravelerRequest) => {
    const enriched: OpenTravelerRequest = {
      ...req,
      userId: req.userId || firebaseUser?.uid || undefined,
      travelerAlias:
        req.travelerAlias ||
        userProfile?.displayName ||
        firebaseUser?.displayName ||
        'Traveler Member',
    };
    setOpenTourRequests((prev) => [enriched, ...prev]);
    appendAudit(
      'Traveler',
      'Posted Open Trip Request',
      `${enriched.destinationName} (${enriched.id})`
    );
    if (isVerifiedSession && firebaseUser) {
      void createOpenTourRequestInDb(firebaseUser.uid, enriched).catch((err) =>
        console.error('Open tour request DB save error:', err)
      );
    }
  };

  const handleSendBookingChat = (bookingId: string, msg: BookingChatMessage) => {
    const target = guideBookings.find((b) => b.id === bookingId) as
      | (SavedGuideBooking & { userId?: string; guideOwnerUid?: string })
      | undefined;
    const nextMessages = [...(target?.chatMessages ?? []), msg].slice(-40);
    setGuideBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, chatMessages: nextMessages } : b))
    );
    if (
      isVerifiedSession &&
      firebaseUser &&
      (isBootstrappedAdmin ||
        target?.userId === firebaseUser.uid ||
        target?.guideOwnerUid === firebaseUser.uid)
    ) {
      void updateGuideBookingInDb(bookingId, { chatMessages: nextMessages })
        .then(() => {
          if (activeDashboard === 'guide') {
            reportGuideResult('success', 'Message sent and synced to booking thread.');
          }
        })
        .catch((err) => {
          console.error('Booking chat DB save error:', err);
          if (activeDashboard === 'guide') {
            reportGuideResult('error', 'Message shown locally, but could not sync to Firestore.');
          }
        });
    } else if (activeDashboard === 'guide') {
      reportGuideResult('success', 'Message added to local demo conversation.');
    }
  };

  const handleSubmitQuote = (quote: TripQuoteRequest) => {
    setTripQuotes((prev) => [quote, ...prev]);
    appendAudit('Traveler', 'Trip Quote Submitted', `${quote.fullName} (${quote.id})`);
    if (isVerifiedSession && firebaseUser) {
      void createTripQuoteInDb(firebaseUser.uid, quote).catch((err) =>
        console.error('Trip quote DB save error:', err)
      );
    }
  };

  const handleAddCommunityPost = (region: string, question: string) => {
    const newPost: CommunityPost = {
      id: `post-${Date.now()}`,
      author: userProfile?.displayName || firebaseUser?.displayName || 'Traveler Member',
      badge: userProfile?.role === 'guide' ? 'Verified Guide' : 'Verified Traveler',
      region,
      timestamp: 'Just now',
      question,
      replies: [],
    };
    setCommunityPosts((prev) => [newPost, ...prev]);
    if (isVerifiedSession && firebaseUser) {
      void createCommunityPostInDb(firebaseUser.uid, newPost).catch((err) =>
        console.error('Community post DB save error:', err)
      );
    }
  };

  const handleAddCommunityReply = (postId: string, text: string) => {
    const targetPost = communityPosts.find((p) => p.id === postId);
    if (targetPost && targetPost.replies.length >= 50) {
      if (activeDashboard === 'guide') {
        reportGuideResult('error', 'This Q&A thread has reached the maximum of 50 replies.');
      } else if (effectiveRole === 'admin') {
        reportAdminResult('error', 'This Q&A thread has reached the maximum of 50 replies.');
      }
      return;
    }

    const newReply = {
      id: `rep-${Date.now()}`,
      author:
        activeDashboard === 'guide'
          ? guides.find((g) => g.id === effectiveGuideId)?.name ??
            userProfile?.displayName ??
            'Verified Guide'
          : activeDashboard === 'admin'
          ? 'BhromonBangladesh Safety Desk'
          : userProfile?.displayName || firebaseUser?.displayName || 'Community Traveler',
      role:
        activeDashboard === 'guide'
          ? 'Verified Guide'
          : activeDashboard === 'admin'
          ? 'Safety Moderator'
          : 'Recent Traveler',
      text,
      timestamp: 'Just now',
    };

    setCommunityPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? {
              ...post,
              replies: [...post.replies, newReply].slice(-50),
            }
          : post
      )
    );

    if (
      isVerifiedSession &&
      firebaseUser &&
      targetPost &&
      (effectiveRole === 'admin' || !targetPost.flagged)
    ) {
      void updateCommunityPostInDb(postId, {
        replies: [...targetPost.replies, newReply].slice(-50),
      })
        .then(() => {
          if (effectiveRole === 'admin') {
            reportAdminResult('success', 'Official Safety Desk reply published.');
          } else if (activeDashboard === 'guide') {
            reportGuideResult('success', 'Guide reply published to Traveler Q&A.');
          }
        })
        .catch((err) => {
          console.error('Community reply DB save error:', err);
          if (effectiveRole === 'admin') {
            reportAdminResult('error', 'Could not save official reply to Firestore.');
          } else if (activeDashboard === 'guide') {
            reportGuideResult('error', 'Failed to publish guide reply to Firestore.');
          }
        });
    }
  };

  // Guide Dashboard Handlers
  const handleToggleGuideAvailability = (id: string) => {
    const target = guides.find((g) => g.id === id) as (TourGuide & { ownerUid?: string }) | undefined;
    if (!target) return;
    const nextVal = !target.availableThisWeek;
    setGuides((prev) =>
      prev.map((g) => (g.id === id ? { ...g, availableThisWeek: nextVal } : g))
    );
    if (
      isVerifiedSession &&
      firebaseUser &&
      (isBootstrappedAdmin || target.ownerUid === firebaseUser.uid)
    ) {
      void updateGuideInDb(id, { availableThisWeek: nextVal })
        .then(() =>
          reportGuideResult(
            'success',
            `Dispatch availability set to ${nextVal ? 'Available' : 'Busy / On Tour'}.`
          )
        )
        .catch((err) => {
          console.error('Guide availability DB update error:', err);
          reportGuideResult('error', 'Could not update availability in Firestore.');
        });
    } else {
      reportGuideResult(
        'success',
        `Demo availability toggled to ${nextVal ? 'Available' : 'Busy / On Tour'}. Activate your personal guide listing above to publish live.`
      );
    }
  };

  const handleUpdateGuideRates = (
    id: string,
    dailyRateBdt: number,
    packageRateBdt: number,
    extras?: Partial<Pick<TourGuide, 'packageLabel' | 'specialty' | 'maxGroupSize'>>
  ) => {
    const target = guides.find((g) => g.id === id) as (TourGuide & { ownerUid?: string }) | undefined;
    const clampedDaily = Math.min(50000, Math.max(500, Math.round(dailyRateBdt)));
    const clampedPackage = Math.min(200000, Math.max(500, Math.round(packageRateBdt)));
    const patch: Partial<TourGuide> = {
      dailyRateBdt: clampedDaily,
      packageRateBdt: clampedPackage,
      ...(extras?.packageLabel !== undefined
        ? { packageLabel: extras.packageLabel.trim().slice(0, 160) }
        : {}),
      ...(extras?.specialty !== undefined
        ? { specialty: extras.specialty.trim().slice(0, 240) }
        : {}),
      ...(extras?.maxGroupSize !== undefined
        ? { maxGroupSize: Math.min(40, Math.max(1, Math.round(extras.maxGroupSize))) }
        : {}),
    };
    setGuides((prev) =>
      prev.map((g) => (g.id === id ? { ...g, ...patch } : g))
    );
    appendAudit('Guide', 'Updated Daily Rate Card & Capacity', id);
    if (
      isVerifiedSession &&
      firebaseUser &&
      (isBootstrappedAdmin || target?.ownerUid === firebaseUser.uid)
    ) {
      void updateGuideInDb(id, patch)
        .then(() =>
          reportGuideResult('success', 'Rate card, escort scope & group capacity synced live.')
        )
        .catch((err) => {
          console.error('Guide rate DB update error:', err);
          reportGuideResult('error', 'Could not sync rate card to Firestore.');
        });
    } else {
      reportGuideResult(
        'success',
        'Demo rate card updated locally. Activate your personal guide listing above to publish live.'
      );
    }
  };

  const handleUpdateBlockedDates = (id: string, blockedDates: string[]) => {
    const target = guides.find((g) => g.id === id) as (TourGuide & { ownerUid?: string }) | undefined;
    const cleanDates = blockedDates.slice(0, 60);
    setGuides((prev) =>
      prev.map((g) => (g.id === id ? { ...g, blockedDates: cleanDates } : g))
    );
    appendAudit('Guide', 'Updated Availability Blackout Calendar', id);
    if (
      isVerifiedSession &&
      firebaseUser &&
      (isBootstrappedAdmin || target?.ownerUid === firebaseUser.uid)
    ) {
      void updateGuideInDb(id, { blockedDates: cleanDates })
        .then(() => reportGuideResult('success', 'Dispatch blackout calendar synced live.'))
        .catch((err) => {
          console.error('Guide blocked dates DB update error:', err);
          reportGuideResult('error', 'Failed to sync blocked dates to Firestore.');
        });
    } else {
      reportGuideResult(
        'success',
        'Demo calendar updated locally. Activate your personal guide listing above to publish live.'
      );
    }
  };

  const handleSendGuideProposal = (payload: {
    openRequest: OpenTravelerRequest;
    guide: TourGuide;
    totalDailyFeeBdt: number;
    logisticsBreakdown: LogisticsBreakdown;
    meetupLocation: string;
    note: string;
  }) => {
    const { openRequest, guide, totalDailyFeeBdt, logisticsBreakdown, meetupLocation, note } =
      payload;
    const cleanTotal = Math.min(200000, Math.max(500, Math.round(totalDailyFeeBdt)));
    const cleanNote = note.trim().slice(0, 240) || 'Verified local guide proposal.';
    const id = `GDE-P-${Math.floor(10000 + Math.random() * 90000)}`;
    const newProposal: SavedGuideBooking & { guideOwnerUid?: string } = {
      id,
      userId: openRequest.userId || firebaseUser?.uid,
      guideId: guide.id,
      guideOwnerUid: firebaseUser?.uid || (guide as TourGuide & { ownerUid?: string }).ownerUid,
      guideName: guide.name,
      travelerName: openRequest.travelerAlias,
      travelerPhone: '+880 1700-000000',
      tripDate: openRequest.preferredDate,
      durationDays: openRequest.durationDays,
      groupSize: openRequest.groupSize,
      meetupLocation: meetupLocation.trim().slice(0, 160) || openRequest.meetupPoint,
      district: openRequest.district,
      phone: guide.phone,
      packageType: openRequest.packagePreference,
      offeredFeeBdt: Math.min(200000, Math.max(500, openRequest.budgetDailyBdt)),
      counterFeeBdt: cleanTotal,
      counterNote: cleanNote,
      rateBdt: cleanTotal,
      voucherCode: `VCH-${id.slice(-5)}`,
      status: 'Guide Proposal',
      initiatedBy: 'guide',
      openRequestId: openRequest.id,
      logisticsBreakdown,
      negotiationHistory: [
        {
          by: 'guide',
          amountBdt: cleanTotal,
          note: cleanNote,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ],
      chatMessages: [],
    };
    setGuideBookings((prev) => [newProposal, ...prev]);
    appendAudit(
      'Guide',
      `Sent Outbound Proposal ৳${cleanTotal}/day`,
      `${openRequest.id} -> ${openRequest.travelerAlias}`
    );
    if (isVerifiedSession && firebaseUser) {
      void createGuideBookingInDb(openRequest.userId || firebaseUser.uid, newProposal)
        .then(() =>
          reportGuideResult(
            'success',
            `Proposal ৳${cleanTotal.toLocaleString('en-US')}/day sent to ${openRequest.travelerAlias}.`
          )
        )
        .catch((err) => {
          console.error('Send guide proposal DB save error:', err);
          reportGuideResult('error', 'Failed to send guide proposal to Firestore.');
        });
    }
  };

  const handleUpdateGuideBookingStatus = (id: string, status: GuideBookingStatus) => {
    const target = guideBookings.find((b) => b.id === id) as
      | (SavedGuideBooking & { userId?: string; guideOwnerUid?: string })
      | undefined;
    const agreedRate =
      status === 'Confirmed'
        ? target?.counterFeeBdt ?? target?.offeredFeeBdt ?? target?.rateBdt ?? 1500
        : target?.rateBdt;

    setGuideBookings((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              status,
              ...(agreedRate !== undefined ? { rateBdt: agreedRate } : {}),
            }
          : b
      )
    );
    if (status === 'Confirmed' && target?.openRequestId) {
      setOpenTourRequests((prev) =>
        prev.map((r) => (r.id === target.openRequestId ? { ...r, status: 'Matched' } : r))
      );
      const openReq = openTourRequests.find((r) => r.id === target.openRequestId);
      if (
        isVerifiedSession &&
        firebaseUser &&
        (isBootstrappedAdmin || openReq?.userId === firebaseUser.uid)
      ) {
        void updateOpenTourRequestStatusInDb(target.openRequestId, 'Matched').catch((err) =>
          console.error('Open request matched DB error:', err)
        );
      }
    }
    appendAudit(
      activeDashboard === 'admin' ? 'Admin' : 'Guide',
      `Guide Booking ${status}`,
      id
    );
    const canGuideWrite =
      target?.guideOwnerUid === firebaseUser?.uid ||
      (status !== 'Completed' && target?.userId === firebaseUser?.uid);
    if (
      isVerifiedSession &&
      firebaseUser &&
      (effectiveRole === 'admin' || canGuideWrite)
    ) {
      void updateGuideBookingInDb(id, {
        status,
        ...(status === 'Confirmed' && agreedRate !== undefined ? { rateBdt: agreedRate } : {}),
      })
        .then(() => {
          if (effectiveRole === 'admin') {
            reportAdminResult('success', `Guide booking ${id} updated to ${status}.`);
          } else if (activeDashboard === 'guide') {
            reportGuideResult('success', `Booking ${id} updated to ${status}.`);
          }
        })
        .catch((err) => {
          console.error('Guide booking status DB update error:', err);
          if (effectiveRole === 'admin') {
            reportAdminResult('error', 'Failed to update guide booking in Firestore.');
          } else if (activeDashboard === 'guide') {
            reportGuideResult('error', 'Failed to update booking status in Firestore.');
          }
        });
    } else if (activeDashboard === 'guide') {
      reportGuideResult('success', `Demo booking ${id} updated locally to ${status}.`);
    }
  };

  const handleCounterGuideBooking = (
    id: string,
    counterFeeBdt: number,
    counterNote: string,
    logisticsBreakdown?: LogisticsBreakdown
  ) => {
    const target = guideBookings.find((b) => b.id === id) as
      | (SavedGuideBooking & { guideOwnerUid?: string })
      | undefined;
    const cleanFee = Math.min(200000, Math.max(500, Math.round(counterFeeBdt)));
    const cleanNote = counterNote.trim().slice(0, 240) || 'Adjusted wage proposal';
    const nextRound: NegotiationRound = {
      by: 'guide',
      amountBdt: cleanFee,
      note: cleanNote,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    const nextHistory: NegotiationRound[] = [...(target?.negotiationHistory ?? []), nextRound].slice(-20);

    setGuideBookings((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              counterFeeBdt: cleanFee,
              counterNote: cleanNote,
              status: 'Countered',
              negotiationHistory: nextHistory,
              ...(logisticsBreakdown ? { logisticsBreakdown } : {}),
            }
          : b
      )
    );
    appendAudit('Guide', `Sent Counter Offer ৳${cleanFee}`, id);
    if (
      isVerifiedSession &&
      firebaseUser &&
      (isBootstrappedAdmin || target?.guideOwnerUid === firebaseUser.uid)
    ) {
      void updateGuideBookingInDb(id, {
        status: 'Countered',
        counterFeeBdt: cleanFee,
        counterNote: cleanNote,
        negotiationHistory: nextHistory,
        ...(logisticsBreakdown ? { logisticsBreakdown } : {}),
      })
        .then(() =>
          reportGuideResult(
            'success',
            `Counter-wage ৳${cleanFee.toLocaleString('en-US')}/day sent for ${id}.`
          )
        )
        .catch((err) => {
          console.error('Guide counter offer DB update error:', err);
          reportGuideResult('error', 'Failed to save counter-offer in Firestore.');
        });
    } else {
      reportGuideResult(
        'success',
        `Demo counter-wage ৳${cleanFee.toLocaleString('en-US')}/day recorded locally.`
      );
    }
  };

  const handleActivateGuideProfile = async (data: {
    name: string;
    district: string;
    specialty: string;
    phone: string;
    dailyRateBdt: number;
    packageRateBdt: number;
    nidNumber: string;
  }) => {
    const newGuideId = firebaseUser
      ? `guide-${firebaseUser.uid.slice(0, 10).toLowerCase()}`
      : `guide-local-${Date.now()}`;
    const cleanDaily = Math.min(50000, Math.max(500, Math.round(data.dailyRateBdt)));
    const cleanPackage = Math.min(200000, Math.max(500, Math.round(data.packageRateBdt)));
    const newGuide: TourGuide & { ownerUid?: string } = {
      id: newGuideId,
      name: data.name.trim().slice(0, 120),
      nameBn: data.name.trim().slice(0, 120),
      district: data.district.trim().slice(0, 120),
      destinationId: 'nafakhum-remakri',
      specialty: data.specialty.trim().slice(0, 240),
      languages: ['Bangla', 'English'],
      nidVerified: false,
      nidNumber: data.nidNumber.trim().slice(0, 40),
      touristPoliceCleared: false,
      policeClearanceId: 'PENDING-POLICE-CHECK',
      indigenousResidentBadge: null,
      communityCert: null,
      dailyRateBdt: cleanDaily,
      packageRateBdt: cleanPackage,
      packageLabel: 'Custom Local Escort + Jeep / Boat Coordination',
      rating: 5,
      tripsCompleted: 0,
      phone: data.phone.trim().slice(0, 24),
      availableThisWeek: true,
      status: 'Pending Review',
      maxGroupSize: 8,
      blockedDates: [],
      ...(firebaseUser ? { ownerUid: firebaseUser.uid } : {}),
    };
    if (isVerifiedSession && firebaseUser) {
      await registerGuideInDb(firebaseUser.uid, newGuide, isBootstrappedAdmin);
    }
    setGuides((prev) => [newGuide, ...prev.filter((g) => g.id !== newGuideId)]);
    setActiveGuideId(newGuideId);
    if (firebaseUser) {
      const updatedProfile: UserAccountProfile = {
        uid: firebaseUser.uid,
        displayName: userProfile?.displayName || newGuide.name,
        role: 'guide',
        homeDivision: userProfile?.homeDivision || 'Chattogram',
        guideId: newGuideId,
        verifiedBadge: userProfile?.verifiedBadge ?? false,
        email: firebaseUser.email || userProfile?.email || '',
        phone: newGuide.phone,
        nidNumber: newGuide.nidNumber,
        emergencyContactName: userProfile?.emergencyContactName,
        emergencyContactPhone: userProfile?.emergencyContactPhone,
        preferredMfsMethod: userProfile?.preferredMfsMethod || 'bKash',
        preferredMfsNumber: userProfile?.preferredMfsNumber,
      };
      if (isVerifiedSession) {
        await saveUserAccountProfile(updatedProfile);
      }
      setUserProfile(updatedProfile);
    }
    appendAudit('Guide', 'Activated Personal Tour Guide Listing', newGuide.name);
    reportGuideResult(
      'success',
      'Personal Tour Guide listing activated and submitted for KYC review.'
    );
  };

  const handleWithdrawEarnings = (withdrawal: GuideWithdrawal) => {
    setGuideWithdrawals((prev) => [withdrawal, ...prev]);
    appendAudit('Guide', `Instant ${withdrawal.method} Withdrawal`, `৳${withdrawal.amountBdt}`);
    if (isVerifiedSession && firebaseUser) {
      void createWithdrawalInDb(firebaseUser.uid, withdrawal)
        .then(() =>
          reportGuideResult(
            'success',
            `Settled ৳${withdrawal.amountBdt.toLocaleString('en-US')} via ${withdrawal.method} (${withdrawal.id}).`
          )
        )
        .catch((err) => {
          console.error('Withdrawal DB save error:', err);
          reportGuideResult('error', 'Could not record withdrawal in Firestore.');
        });
    }
  };

  const handleUpdateDestinationCondition = (destId: string, liveCondition: string) => {
    const targetDest = destinations.find((d) => d.id === destId);
    setDestinations((prev) =>
      prev.map((d) => (d.id === destId ? { ...d, liveCondition } : d))
    );
    appendAudit('Guide', 'Updated Trail Condition', destId);
    if (isVerifiedSession && firebaseUser) {
      void updateDestinationLiveConditionInDb(destId, liveCondition, {
        crowdMeter: targetDest?.crowdMeter || 'Moderate',
        permitRules: targetDest?.permitRules || [],
      })
        .then(() =>
          reportGuideResult(
            'success',
            `Live trail report published for ${targetDest?.name || destId}.`
          )
        )
        .catch((err) => {
          console.error('Guide trail condition DB update error:', err);
          reportGuideResult('error', 'Could not publish trail condition to Firestore.');
        });
    }
  };

  // Admin Operations Handlers
  const isAdminSession = effectiveRole === 'admin' && isVerifiedSession;

  const handleUpdateDestination = (id: string, patch: Partial<Destination>) => {
    const existingDest = destinations.find((d) => d.id === id);
    if (!existingDest) return;
    const updatedDest: Destination = { ...existingDest, ...patch };
    setDestinations((prev) => prev.map((d) => (d.id === id ? updatedDest : d)));
    appendAudit('Admin', 'Updated Destination Procedure', updatedDest.name);
    if (isAdminSession) {
      void upsertDestinationConditionInDb(updatedDest)
        .then(() => reportAdminResult('success', `Saved live rules & conditions for ${updatedDest.name}.`))
        .catch((err) => {
          console.error('Destination condition DB error:', err);
          reportAdminResult('error', 'Failed to sync destination rules to Firestore.');
        });
    }
  };

  const handleUpdateStay = (id: string, patch: Partial<StayListing>) => {
    const existingStay = stays.find((s) => s.id === id);
    setStays((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
    appendAudit('Admin', 'Updated Stay Compliance', existingStay?.name || id);
    if (isAdminSession && existingStay) {
      void updateStayInDb(existingStay, patch)
        .then(() => reportAdminResult('success', `Updated compliance for ${existingStay.name}.`))
        .catch((err) => {
          console.error('Stay update DB error:', err);
          reportAdminResult('error', 'Failed to update stay listing in Firestore.');
        });
    }
  };

  const handleAddStay = (stay: StayListing) => {
    setStays((prev) => [stay, ...prev]);
    appendAudit('Admin', 'Added Stay / Houseboat Listing', stay.name);
    if (isAdminSession) {
      void updateStayInDb(stay, {})
        .then(() => reportAdminResult('success', `Published ${stay.name} to catalog.`))
        .catch((err) => {
          console.error('Add stay DB error:', err);
          reportAdminResult('error', 'Failed to publish stay listing to Firestore.');
        });
    }
  };

  const handleUpdateStayBookingStatus = (
    id: string,
    status: 'Confirmed' | 'Checked-In' | 'Cancelled'
  ) => {
    const existingBooking = stayBookings.find((b) => b.id === id) as
      | (SavedStayBooking & { userId?: string })
      | undefined;
    setStayBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
    appendAudit('Admin', `Stay Booking ${status}`, id);
    if (
      isVerifiedSession &&
      firebaseUser &&
      (isAdminSession ||
        (status === 'Cancelled' && existingBooking?.userId === firebaseUser.uid))
    ) {
      void updateStayBookingInDb(id, { status })
        .then(() => reportAdminResult('success', `Stay booking ${id} marked ${status}.`))
        .catch((err) => {
          console.error('Stay booking status DB update error:', err);
          reportAdminResult('error', 'Failed to update stay booking status.');
        });
    }
  };

  const handleAuditStayTransaction = (
    id: string,
    auditStatus: 'Pending Audit' | 'Verified TXN' | 'Flagged'
  ) => {
    setStayBookings((prev) => prev.map((b) => (b.id === id ? { ...b, auditStatus } : b)));
    appendAudit('Admin', `MFS Transaction ${auditStatus}`, id);
    if (isAdminSession) {
      void updateStayBookingInDb(id, { auditStatus })
        .then(() => reportAdminResult('success', `MFS transaction ${id} marked ${auditStatus}.`))
        .catch((err) => {
          console.error('Stay audit DB update error:', err);
          reportAdminResult('error', 'Failed to update MFS audit status.');
        });
    }
  };

  const handleUpdateGuide = (id: string, patch: Partial<TourGuide>) => {
    setGuides((prev) => prev.map((g) => (g.id === id ? { ...g, ...patch } : g)));
    appendAudit('Admin', 'Updated Guide KYC / Status', id);
    if (isAdminSession) {
      void updateGuideInDb(id, patch)
        .then(() => reportAdminResult('success', `Updated guide record ${id}.`))
        .catch((err) => {
          console.error('Admin guide update DB error:', err);
          reportAdminResult('error', 'Failed to update guide KYC status.');
        });
    }
  };

  const handleAddGuide = (guide: TourGuide) => {
    setGuides((prev) => [guide, ...prev]);
    appendAudit('Admin', 'Onboarded Guide Applicant', guide.name);
    if (isVerifiedSession && firebaseUser) {
      void registerGuideInDb(firebaseUser.uid, guide, isAdminSession)
        .then(() => reportAdminResult('success', `Onboarded ${guide.name} to KYC queue.`))
        .catch((err) => {
          console.error('Register guide DB error:', err);
          reportAdminResult('error', 'Failed to register new guide applicant.');
        });
    }
  };

  const handleUpdateOpenRequestStatus = (
    id: string,
    status: OpenTravelerRequest['status']
  ) => {
    setOpenTourRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    appendAudit('Admin', `Open Trip Lead ${status}`, id);
    if (isAdminSession) {
      void updateOpenTourRequestStatusInDb(id, status)
        .then(() => reportAdminResult('success', `Open lead ${id} updated to ${status}.`))
        .catch((err) => {
          console.error('Open lead status DB error:', err);
          reportAdminResult('error', 'Failed to update open lead status.');
        });
    }
  };

  const handleUpdateQuoteStatus = (
    id: string,
    status: 'Pending Dispatch' | 'Itinerary Sent' | 'Confirmed'
  ) => {
    setTripQuotes((prev) => prev.map((q) => (q.id === id ? { ...q, status } : q)));
    appendAudit('Admin', `Quote ${status}`, id);
    if (isAdminSession) {
      void updateTripQuoteStatusInDb(id, status)
        .then(() => reportAdminResult('success', `Trip quote ${id} marked ${status}.`))
        .catch((err) => {
          console.error('Quote status DB error:', err);
          reportAdminResult('error', 'Failed to update trip quote status.');
        });
    }
  };

  const handlePublishAlert = (alert: WeatherAlert) => {
    setWeatherAlerts((prev) => [alert, ...prev]);
    appendAudit('Admin', 'Published Safety Broadcast', alert.title);
    if (isAdminSession) {
      void publishAlertInDb(alert)
        .then(() => reportAdminResult('success', `Broadcast published: ${alert.title}`))
        .catch((err) => {
          console.error('Publish alert DB error:', err);
          reportAdminResult('error', 'Failed to publish safety advisory.');
        });
    }
  };

  const handleToggleUrgentBroadcast = (id: string) => {
    const target = weatherAlerts.find((a) => a.id === id);
    const nextUrgent = !target?.isUrgentBroadcast;
    setWeatherAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, isUrgentBroadcast: nextUrgent } : a))
    );
    appendAudit('Admin', 'Toggled Urgent Top Banner', id);
    if (isAdminSession) {
      void toggleUrgentAlertInDb(id, nextUrgent)
        .then(() =>
          reportAdminResult(
            'success',
            nextUrgent ? 'Pinned urgent banner across app.' : 'Cleared urgent top banner.'
          )
        )
        .catch((err) => {
          console.error('Toggle urgent alert DB error:', err);
          reportAdminResult('error', 'Failed to toggle urgent banner.');
        });
    }
  };

  const handleRemoveAlert = (id: string) => {
    setWeatherAlerts((prev) => prev.filter((a) => a.id !== id));
    appendAudit('Admin', 'Archived Safety Bulletin', id);
    if (isAdminSession) {
      void removeAlertInDb(id)
        .then(() => reportAdminResult('success', 'Archived safety bulletin.'))
        .catch((err) => {
          console.error('Remove alert DB error:', err);
          reportAdminResult('error', 'Failed to archive safety bulletin.');
        });
    }
  };

  const handleModeratePost = (id: string) => {
    const target = communityPosts.find((p) => p.id === id);
    const nextFlagged = !target?.flagged;
    setCommunityPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, flagged: nextFlagged } : p))
    );
    appendAudit('Admin', nextFlagged ? 'Hid Community Post' : 'Restored Community Post', id);
    if (isAdminSession) {
      void updateCommunityPostInDb(id, { flagged: nextFlagged })
        .then(() =>
          reportAdminResult(
            'success',
            nextFlagged ? 'Post hidden from traveler feed.' : 'Post restored to public feed.'
          )
        )
        .catch((err) => {
          console.error('Moderate post DB error:', err);
          reportAdminResult('error', 'Failed to update post moderation status.');
        });
    }
  };

  const handleDeleteCommunityPost = (id: string) => {
    setCommunityPosts((prev) => prev.filter((p) => p.id !== id));
    appendAudit('Admin', 'Deleted Community Post', id);
    if (isAdminSession) {
      void deleteCommunityPostInDb(id)
        .then(() => reportAdminResult('success', 'Community post permanently deleted.'))
        .catch((err) => {
          console.error('Delete post DB error:', err);
          reportAdminResult('error', 'Failed to delete community post.');
        });
    }
  };

  const handleRegisterAccountAsGuide = async (data: PendingGuideApplication) => {
    if (!firebaseUser || !firebaseUser.emailVerified) {
      throw new Error('Verified account required to register as a tour guide.');
    }
    const newGuideId = `guide-${firebaseUser.uid.slice(0, 10).toLowerCase()}`;
    const newGuide: TourGuide & { ownerUid?: string } = {
      id: newGuideId,
      name: data.name,
      nameBn: data.name,
      district: data.district,
      destinationId: 'nafakhum-remakri',
      specialty: data.specialty,
      languages: ['Bangla', 'English'],
      nidVerified: false,
      nidNumber: data.nidNumber,
      touristPoliceCleared: false,
      policeClearanceId: 'PENDING-POLICE-CHECK',
      indigenousResidentBadge: null,
      communityCert: null,
      dailyRateBdt: data.dailyRateBdt,
      packageRateBdt: Math.max(data.dailyRateBdt * 2, 4500),
      packageLabel: 'Custom Local Escort + Jeep / Boat Coordination',
      rating: 5,
      tripsCompleted: 0,
      phone: data.phone,
      availableThisWeek: true,
      status: 'Pending Review',
      maxGroupSize: 8,
      blockedDates: [],
      ownerUid: firebaseUser.uid,
    };

    await registerGuideInDb(firebaseUser.uid, newGuide, isBootstrappedAdmin);
    setGuides((prev) => [newGuide, ...prev.filter((g) => g.id !== newGuideId)]);
    setActiveGuideId(newGuideId);

    const updatedProfile: UserAccountProfile = {
      uid: firebaseUser.uid,
      displayName: userProfile?.displayName || data.name,
      role: 'guide',
      homeDivision: userProfile?.homeDivision || 'Chattogram',
      guideId: newGuideId,
      verifiedBadge: userProfile?.verifiedBadge ?? false,
      email: firebaseUser.email || userProfile?.email || '',
      phone: data.phone,
      nidNumber: data.nidNumber,
      emergencyContactName: userProfile?.emergencyContactName,
      emergencyContactPhone: userProfile?.emergencyContactPhone,
      preferredMfsMethod:
        data.preferredMfsMethod || userProfile?.preferredMfsMethod || 'bKash',
      preferredMfsNumber: data.preferredMfsNumber || userProfile?.preferredMfsNumber,
    };
    await saveUserAccountProfile(updatedProfile);
    setUserProfile(updatedProfile);
    appendAudit('Guide Applicant', 'Submitted KYC Guide Application', data.name);
  };

  const handleSignVoucher = async (
    kind: 'stay' | 'guide',
    item: SavedStayBooking | SavedGuideBooking
  ): Promise<SignedVoucherStamp | null> => {
    if (!firebaseUser || !firebaseUser.emailVerified) {
      return null;
    }
    const idToken = await firebaseUser.getIdToken();
    if (kind === 'stay') {
      const stayItem = item as SavedStayBooking;
      return signVoucherOnServer(idToken, {
        bookingId: stayItem.id,
        kind: 'stay',
        amountBdt: stayItem.advancePaidBdt,
        partnerName: stayItem.stayName,
      });
    }
    const guideItem = item as SavedGuideBooking;
    return signVoucherOnServer(idToken, {
      bookingId: guideItem.id,
      kind: 'guide',
      amountBdt: guideItem.rateBdt,
      partnerName: guideItem.guideName,
    });
  };

  const accountLabel = firebaseUser
    ? userProfile?.displayName || firebaseUser.displayName || firebaseUser.email || 'Account'
    : null;

  const liveUrgentBanner = weatherAlerts.find((a) => a.isUrgentBroadcast);

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {quotaExceeded && (
        <div
          role="alert"
          className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm"
        >
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Live Urgent Emergency Advisory Top Banner (controlled by Admin Broadcaster) */}
      {liveUrgentBanner && (
        <div
          role="region"
          aria-label="Urgent Emergency Safety Advisory"
          className={`px-4 py-2.5 text-xs border-b ${
            liveUrgentBanner.severity === 'Watch'
              ? 'bg-red-700 text-white border-red-800'
              : 'bg-amber-100 text-amber-950 border-amber-300'
          }`}
        >
          <div className="max-w-[1400px] mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-start sm:items-center gap-2 min-w-0">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
              <p className="leading-snug">
                <span className="font-semibold uppercase tracking-wide mr-1.5">
                  URGENT {liveUrgentBanner.severity}:
                </span>
                <span className="font-semibold">{liveUrgentBanner.title}</span>
                <span className="opacity-90">
                  {' '}
                  ({liveUrgentBanner.region}) — {liveUrgentBanner.detail}
                </span>
              </p>
            </div>
            {activeDashboard === 'admin' && (
              <button
                type="button"
                onClick={() => handleToggleUrgentBroadcast(liveUrgentBanner.id)}
                aria-label="Clear urgent top banner"
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded bg-black/20 hover:bg-black/30 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <X className="w-3 h-3" aria-hidden="true" />
                <span>Clear Banner</span>
              </button>
            )}
          </div>
        </div>
      )}

      <Header
        lang={lang}
        onToggleLang={setLang}
        userRole={effectiveRole}
        activeDashboard={activeDashboard}
        activeSection={activeSection}
        onNavigateHome={handleNavigateHome}
        onSelectPortal={(portal) => {
          navigateToPortal(portal);
        }}
        activeGuideTab={guideTab}
        onSelectGuideTab={(tab) => {
          navigateToPortal('guide');
          setGuideTab(tab);
        }}
        activeAdminTab={adminTab}
        onSelectAdminTab={(tab) => {
          navigateToPortal('admin');
          setAdminTab(tab);
        }}
        accountLabel={accountLabel}
        onOpenAccount={handleOpenAccountOrPortalLogin}
        onSignOut={handleSignOut}
        destinations={destinations}
        onInspectDestination={(dest) => setActiveModalDest(dest)}
        onOpenFeatureGuide={() => setFeatureGuideOpen(true)}
      />

      <WebsiteFeatureGuideModal
        isOpen={featureGuideOpen}
        onClose={() => setFeatureGuideOpen(false)}
        lang={lang}
        onSelectFeatureAction={(act) => {
          if (act === 'traveler') {
            navigateToPortal('traveler');
          } else if (act === 'guide') {
            navigateToPortal('guide');
          } else if (act === 'admin') {
            navigateToPortal('admin');
          } else if (act === 'live-map') {
            navigateToPortal('traveler');
            setActiveSection('live-map');
          } else if (act === 'stays') {
            navigateToPortal('traveler');
            setActiveSection('stays');
          } else if (act === 'vault') {
            setVaultOpen(true);
          } else if (act === 'safety') {
            navigateToPortal('traveler');
            setActiveSection('safety');
          }
        }}
      />

      {/* Role-isolated Portal Session Indicator Banner */}
      {effectiveRole === 'guide' && activeDashboard === 'guide' && (
        <div className="bg-emerald-900 text-emerald-100 border-b border-emerald-950">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
              <span className="font-semibold text-white">
                {lang === 'bn' ? 'ট্যুর গাইড পার্টনার সেশন:' : 'Tour Guide Partner Session:'}
              </span>
              <span>
                {userProfile?.displayName ||
                  boundGuide?.name ||
                  guides.find((g) => g.id === effectiveGuideId)?.name ||
                  'Verified Guide Partner'}
              </span>
              <span className="hidden md:inline text-emerald-300/80">· Isolated Partner Workspace</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setAuthModalPortal('guide');
                  setAuthModalOpen(true);
                }}
                className="px-2.5 py-1 rounded bg-emerald-800 hover:bg-emerald-700 text-white font-medium transition-colors cursor-pointer"
              >
                {lang === 'bn' ? 'প্রোফাইল সেটিংস' : 'Profile Settings'}
              </button>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="px-2.5 py-1 rounded bg-black/25 hover:bg-black/40 text-emerald-200 font-medium transition-colors cursor-pointer"
              >
                {lang === 'bn' ? 'লগআউট' : 'Sign Out'}
              </button>
            </div>
          </div>
        </div>
      )}

      {effectiveRole === 'admin' && activeDashboard === 'admin' && (
        <div className="bg-purple-950 text-purple-100 border-b border-purple-900">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-purple-300 shrink-0" aria-hidden="true" />
              <span className="font-semibold text-white">
                {lang === 'bn' ? 'অ্যাডমিনিস্ট্রেটর সিকিউর সেশন:' : 'Administrator Privileged Session:'}
              </span>
              <span>{firebaseUser?.email || 'Platform Admin'}</span>
              <span className="hidden md:inline text-purple-300/80">· Full Operations & Safety Authority</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setAuthModalPortal('admin');
                  setAuthModalOpen(true);
                }}
                className="px-2.5 py-1 rounded bg-purple-900 hover:bg-purple-800 text-white font-medium transition-colors cursor-pointer"
              >
                {lang === 'bn' ? 'অ্যাডমিন প্রোফাইল' : 'Admin Profile'}
              </button>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="px-2.5 py-1 rounded bg-red-950/60 hover:bg-red-900 text-red-200 font-medium transition-colors cursor-pointer"
              >
                {lang === 'bn' ? 'লগআউট' : 'Sign Out'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Active Viewport */}
      <main className="flex-1 flex flex-col">
        {effectiveRole === 'guest' &&
        (activeDashboard === 'guide' ||
          activeDashboard === 'admin' ||
          showTravelerLoginPage) ? (
          <PortalAuthView
            variant="page"
            selectedPortal={showTravelerLoginPage ? 'traveler' : activeDashboard}
            onSwitchPortal={(portal) => {
              if (portal === 'traveler') {
                navigateToPortal('traveler');
                setShowTravelerLoginPage(true);
              } else {
                navigateToPortal(portal);
              }
            }}
            onBackToExplorer={() => {
              navigateToPortal('traveler');
              setShowTravelerLoginPage(false);
            }}
            firebaseUser={firebaseUser}
            profile={userProfile}
            openLeadsCount={openTourRequests.filter((r) => r.status === 'Open').length}
            onProfileSaved={(updated) => {
              setUserProfile(updated);
              if (updated.role === 'guide' && updated.guideId) {
                setActiveGuideId(updated.guideId);
              }
            }}
            onRegisterAsGuide={handleRegisterAccountAsGuide}
            onAuthComplete={() => setShowTravelerLoginPage(false)}
          />
        ) : !isAuthorizedForDashboard(activeDashboard) ? (
          <AccessRestrictedGuard
            lang={lang}
            currentRole={effectiveRole}
            requiredRole={activeDashboard}
            userDisplayName={userProfile?.displayName || firebaseUser?.displayName}
            userEmail={firebaseUser?.email}
            onNavigateToAuthorized={() => {
              if (effectiveRole === 'admin') navigateToPortal('admin');
              else if (effectiveRole === 'guide') navigateToPortal('guide');
              else navigateToPortal('traveler');
            }}
            onOpenAuthModal={() => {
              setAuthModalPortal(activeDashboard);
              setAuthModalOpen(true);
            }}
            onSignOut={handleSignOut}
          />
        ) : (
          <>
            {activeDashboard === 'traveler' && (
              <TravelerDashboard
                lang={lang}
                activeSection={activeSection}
                onToggleLang={setLang}
                isOnline={isOnline}
                installLabel={t.toolbar.installApp}
                destinations={destinations}
                selectedTripIds={selectedTripIds}
                onToggleTrip={handleToggleTrip}
                onResetTrips={() => setSelectedTripIds([])}
                onInspectDestination={(dest) => setActiveModalDest(dest)}
                stays={stays}
                stayBookings={stayBookings}
                onConfirmStayBooking={handleConfirmStayBooking}
                guides={guides}
                guideBookings={guideBookings}
                openTourRequests={openTourRequests}
                onCreateOpenRequest={handleCreateOpenRequest}
                onBookGuide={handleBookGuide}
                onAcceptGuideCounter={handleAcceptGuideCounter}
                onTravelerCounterGuide={handleTravelerCounterGuide}
                onDeclineGuideBooking={handleDeclineGuideBooking}
                onSendBookingChat={handleSendBookingChat}
                savedOfflineRoutes={savedOfflineRoutes}
                onSaveOfflineRoute={handleSaveOfflineRoute}
                weatherAlerts={weatherAlerts}
                communityPosts={communityPosts}
                onAddPost={handleAddCommunityPost}
                onAddReply={handleAddCommunityReply}
                tripQuotes={tripQuotes}
                onSubmitQuote={handleSubmitQuote}
                onOpenVault={() => setVaultOpen(true)}
                onSignVoucher={handleSignVoucher}
                navCommand={navCommand}
                userRole={effectiveRole}
                onOpenPortalLogin={(portal) => handleOpenAccountOrPortalLogin(portal)}
              />
            )}

            {activeDashboard === 'guide' && (
              <TourGuideDashboard
                lang={lang}
                guides={guides}
                activeGuideId={effectiveGuideId}
                userDisplayName={userProfile?.displayName || firebaseUser?.displayName || undefined}
                userPhone={userProfile?.phone}
                userNidNumber={userProfile?.nidNumber}
                isAccountBoundGuide={isAccountBoundGuide}
                onSelectActiveGuide={setActiveGuideId}
                onActivateGuideProfile={handleActivateGuideProfile}
                onToggleGuideAvailability={handleToggleGuideAvailability}
                onUpdateGuideRates={handleUpdateGuideRates}
                onUpdateBlockedDates={handleUpdateBlockedDates}
                guideBookings={guideBookings}
                openTourRequests={openTourRequests}
                onSendGuideProposal={handleSendGuideProposal}
                onUpdateGuideBookingStatus={handleUpdateGuideBookingStatus}
                onCounterGuideBooking={handleCounterGuideBooking}
                onSendBookingChat={handleSendBookingChat}
                guideWithdrawals={guideWithdrawals}
                onWithdrawEarnings={handleWithdrawEarnings}
                destinations={destinations}
                onUpdateDestinationCondition={handleUpdateDestinationCondition}
                communityPosts={communityPosts}
                onAddReply={handleAddCommunityReply}
                controlledTab={guideTab}
                onTabChange={setGuideTab}
                actionFeedback={guideActionFeedback}
                onDismissFeedback={() => setGuideActionFeedback(null)}
              />
            )}

            {activeDashboard === 'admin' && (
              <AdminDashboard
                lang={lang}
                destinations={destinations}
                onUpdateDestination={handleUpdateDestination}
                stays={stays}
                onUpdateStay={handleUpdateStay}
                onAddStay={handleAddStay}
                stayBookings={stayBookings}
                onUpdateStayBookingStatus={handleUpdateStayBookingStatus}
                onAuditStayTransaction={handleAuditStayTransaction}
                guides={guides}
                onUpdateGuide={handleUpdateGuide}
                onAddGuide={handleAddGuide}
                guideBookings={guideBookings}
                onUpdateGuideBookingStatus={handleUpdateGuideBookingStatus}
                openTourRequests={openTourRequests}
                onUpdateOpenRequestStatus={handleUpdateOpenRequestStatus}
                guideWithdrawals={guideWithdrawals}
                tripQuotes={tripQuotes}
                onUpdateQuoteStatus={handleUpdateQuoteStatus}
                weatherAlerts={weatherAlerts}
                onPublishAlert={handlePublishAlert}
                onToggleUrgentBroadcast={handleToggleUrgentBroadcast}
                onRemoveAlert={handleRemoveAlert}
                communityPosts={communityPosts}
                onModeratePost={handleModeratePost}
                onDeletePost={handleDeleteCommunityPost}
                onAddAdminReply={handleAddCommunityReply}
                auditLog={auditLog}
                actionFeedback={adminActionFeedback}
                onDismissFeedback={() => setAdminActionFeedback(null)}
                controlledTab={adminTab}
                onTabChange={setAdminTab}
              />
            )}
          </>
        )}
      </main>

      {/* Role-isolated Editorial Footer */}
      <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 py-10 mt-auto">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-semibold text-white">BhromonBangladesh</span>
              {effectiveRole === 'guide' ? (
                <span className="text-[11px] font-medium text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                  Tour Guide Partner Network
                </span>
              ) : effectiveRole === 'admin' ? (
                <span className="text-[11px] font-medium text-purple-300 bg-purple-950/80 px-2 py-0.5 rounded border border-purple-800">
                  National Administrative Console
                </span>
              ) : (
                <span className="text-[11px] font-medium text-slate-400">
                  Bangladesh Travel Platform
                </span>
              )}
            </div>
          </div>

          {/* Role-filtered Footer Links */}
          <div className="flex flex-wrap items-center gap-5 text-xs text-slate-400">
            {effectiveRole === 'guide' ? (
              <>
                <button
                  type="button"
                  onClick={() => setGuideTab('overview')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Overview &amp; Stats
                </button>
                <button
                  type="button"
                  onClick={() => setGuideTab('requests')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Requests &amp; Leads
                </button>
                <button
                  type="button"
                  onClick={() => setGuideTab('calendar')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Calendar &amp; Rates
                </button>
                <button
                  type="button"
                  onClick={() => setGuideTab('checklists')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Checkpost Ops &amp; SOS
                </button>
                <button
                  type="button"
                  onClick={() => setGuideTab('payouts')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Earnings &amp; Payouts
                </button>
                <button
                  type="button"
                  onClick={() => setGuideTab('qa')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Community Q&amp;A
                </button>
              </>
            ) : effectiveRole === 'admin' ? (
              <>
                <button
                  type="button"
                  onClick={() => setAdminTab('overview')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Platform KPIs
                </button>
                <button
                  type="button"
                  onClick={() => setAdminTab('guides')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  KYC Pipeline
                </button>
                <button
                  type="button"
                  onClick={() => setAdminTab('stays')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  MFS Audits
                </button>
                <button
                  type="button"
                  onClick={() => setAdminTab('safety')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Safety Broadcaster
                </button>
                <button
                  type="button"
                  onClick={() => setAdminTab('bookings')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Audit Trail
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleNavigateHome('destinations')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Destinations
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigateHome('live-map')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Live Map
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigateHome('plan-trip')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Plan Your Trip
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigateHome('stays')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Eco-Stays
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigateHome('safety')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Safety &amp; SOS
                </button>
                {effectiveRole === 'guest' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleOpenAccountOrPortalLogin('traveler')}
                      className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors cursor-pointer"
                    >
                      Traveler Login
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateToPortal('guide')}
                      className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors cursor-pointer"
                    >
                      Tour Guide Portal
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateToPortal('admin')}
                      className="text-purple-300 hover:text-purple-200 font-medium transition-colors cursor-pointer"
                    >
                      Admin Console
                    </button>
                  </>
                )}
              </>
            )}
            <span className="text-slate-500">© 2026 BhromonBangladesh</span>
          </div>
        </div>
      </footer>

      <DestinationModal
        lang={lang}
        destination={activeModalDest}
        isAdded={activeModalDest ? selectedTripIds.includes(activeModalDest.id) : false}
        stays={stays}
        guides={guides}
        onClose={() => setActiveModalDest(null)}
        onToggleTrip={handleToggleTrip}
        onBookNow={handleBookExpedition}
      />

      <OfflineVaultModal
        open={vaultOpen}
        onClose={() => setVaultOpen(false)}
        savedRoutes={savedOfflineRoutes}
        stayBookings={stayBookings}
        guideBookings={guideBookings}
        onClearRoutes={() => setSavedOfflineRoutes([])}
      />

      <AuthAccountModal
        open={authModalOpen}
        initialPortal={authModalPortal}
        openLeadsCount={openTourRequests.filter((r) => r.status === 'Open').length}
        onClose={() => setAuthModalOpen(false)}
        firebaseUser={firebaseUser}
        profile={userProfile}
        backendSession={backendSession}
        onProfileSaved={(updated) => {
          setUserProfile(updated);
          if (updated.role === 'guide' && updated.guideId) {
            setActiveGuideId(updated.guideId);
          }
        }}
        onRegisterAsGuide={handleRegisterAccountAsGuide}
        onPortalSwitched={(portal) => {
          navigateToPortal(portal);
        }}
      />
    </div>
  );
}
