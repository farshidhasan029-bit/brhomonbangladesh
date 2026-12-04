import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  AlertTriangle,
  ArrowLeft,
  Globe,
  X,
} from 'lucide-react';
import { DESTINATIONS, Destination } from './data/destinations';
import {
  AdminAuditEntry,
  CommunityPost,
  GUIDES,
  GuideWithdrawal,
  INITIAL_COMMUNITY_POSTS,
  INITIAL_TRIP_QUOTES,
  STAYS,
  StayListing,
  TourGuide,
  TripQuoteRequest,
  WEATHER_ALERTS,
  WeatherAlert,
} from './data/bangladeshPlatformData';
import { Lang, TRANSLATIONS } from './i18n/translations';
import { useOnlineStatus } from './hooks/usePWA';
import { auth, BOOTSTRAPPED_ADMIN_EMAIL, db } from './firebase';
import {
  AccountRole,
  BackendSessionInfo,
  createCommunityPostInDb,
  createGuideBookingInDb,
  createStayBookingInDb,
  createTripQuoteInDb,
  createWithdrawalInDb,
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
  subscribeGuideBookings,
  subscribePublicAndUserGuides,
  subscribeStayBookings,
  subscribeStays,
  subscribeTripQuotes,
  subscribeWeatherAlerts,
  subscribeWithdrawals,
  toggleUrgentAlertInDb,
  updateCommunityPostInDb,
  updateGuideBookingInDb,
  updateGuideInDb,
  updateStayBookingInDb,
  updateStayInDb,
  updateTripQuoteStatusInDb,
  UserAccountProfile,
  verifyBackendSession,
  writeAuditLogInDb,
} from './services/firestoreSync';
import { DashboardRole, Header, HomeSection } from './components/Header';
import { AccessRestrictedGuard } from './components/AccessRestrictedGuard';
import { AuthAccountModal } from './components/AuthAccountModal';
import { DestinationModal } from './components/DestinationModal';
import { OfflineVaultModal } from './components/OfflineVaultModal';
import { SavedStayBooking } from './components/StaysSection';
import { SavedGuideBooking } from './components/GuidesSection';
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

export default function App() {
  const isOnline = useOnlineStatus();
  const [lang, setLang] = usePersistentState<Lang>('brhomonbd_lang_v1', 'en');
  const [activeDashboard, setActiveDashboard] = usePersistentState<DashboardRole>(
    'brhomonbd_dashboard_v2',
    'traveler'
  );
  const [activeGuideId, setActiveGuideId] = usePersistentState<string>(
    'brhomonbd_active_guide_v1',
    'guide-kyaw'
  );

  // Firebase Auth & Cloud Backend Session State
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserAccountProfile | null>(null);
  const [backendSession, setBackendSession] = useState<BackendSessionInfo | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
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
        return found && found.image ? { ...d, image: found.image } : d;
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

  // Strict role binding: automatically routes the user into their authorized workspace
  useEffect(() => {
    if (effectiveRole === 'admin') {
      setActiveDashboard('admin');
    } else if (effectiveRole === 'guide') {
      setActiveDashboard('guide');
    } else {
      setActiveDashboard('traveler');
    }
  }, [effectiveRole, setActiveDashboard]);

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
    setActiveDashboard('traveler');
    setActiveSection(section);
    setNavCommand((prev) => ({ section, seq: (prev?.seq ?? 0) + 1 }));
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setUserProfile(null);
      setBackendSession(null);
      setActiveDashboard('traveler');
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
              const probe = await getDoc(doc(db, 'weatherAlerts', WEATHER_ALERTS[0].id));
              if (!probe.exists()) {
                await seedInitialDatabaseCatalogIfAdmin(
                  user.uid,
                  GUIDES,
                  STAYS,
                  WEATHER_ALERTS
                );
              }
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
      if (rows.length > 0) {
        setGuides(rows);
      }
    });

    const unsubStays = subscribeStays(isBootstrappedAdmin, (rows) => {
      if (rows.length > 0) {
        setStays(rows);
      }
    });

    const unsubAlerts = subscribeWeatherAlerts((rows) => {
      if (rows.length > 0) {
        setWeatherAlerts(rows);
      }
    });

    const unsubPosts = subscribeCommunityPosts(isBootstrappedAdmin, (rows) => {
      if (rows.length > 0) {
        setCommunityPosts(rows);
      }
    });

    return () => {
      unsubGuides();
      unsubStays();
      unsubAlerts();
      unsubPosts();
    };
  }, [
    firebaseUser,
    isVerifiedSession,
    isBootstrappedAdmin,
    setGuides,
    setStays,
    setWeatherAlerts,
    setCommunityPosts,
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

  const appendAudit = (actor: string, action: string, target: string) => {
    const entry: AdminAuditEntry = {
      id: `aud-${Date.now()}`,
      actor,
      action,
      target,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setAuditLog((prev) => [entry, ...prev.slice(0, 29)]);
    if (isBootstrappedAdmin && firebaseUser) {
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
    setGuideBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              rateBdt: b.counterFeeBdt ?? b.rateBdt,
              status: 'Confirmed',
            }
          : b
      )
    );
    appendAudit('Traveler', 'Accepted Guide Counter-Offer', bookingId);
    if (isVerifiedSession && firebaseUser) {
      void updateGuideBookingInDb(bookingId, {
        status: 'Confirmed',
        rateBdt: nextRate,
      }).catch((err) => console.error('Accept counter DB error:', err));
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
    const newReply = {
      id: `rep-${Date.now()}`,
      author:
        activeDashboard === 'guide'
          ? guides.find((g) => g.id === activeGuideId)?.name ??
            userProfile?.displayName ??
            'Verified Guide'
          : activeDashboard === 'admin'
          ? 'BrhomonBD Safety Desk'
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
              replies: [...post.replies, newReply],
            }
          : post
      )
    );

    if (isVerifiedSession && firebaseUser && targetPost && !targetPost.flagged) {
      void updateCommunityPostInDb(postId, {
        replies: [...targetPost.replies, newReply],
      }).catch((err) => console.error('Community reply DB save error:', err));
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
      void updateGuideInDb(id, { availableThisWeek: nextVal }).catch((err) =>
        console.error('Guide availability DB update error:', err)
      );
    }
  };

  const handleUpdateGuideRates = (id: string, dailyRateBdt: number, packageRateBdt: number) => {
    const target = guides.find((g) => g.id === id) as (TourGuide & { ownerUid?: string }) | undefined;
    setGuides((prev) =>
      prev.map((g) => (g.id === id ? { ...g, dailyRateBdt, packageRateBdt } : g))
    );
    appendAudit('Guide', 'Updated Daily Rate Card', id);
    if (
      isVerifiedSession &&
      firebaseUser &&
      (isBootstrappedAdmin || target?.ownerUid === firebaseUser.uid)
    ) {
      void updateGuideInDb(id, { dailyRateBdt, packageRateBdt }).catch((err) =>
        console.error('Guide rate DB update error:', err)
      );
    }
  };

  const handleUpdateGuideBookingStatus = (
    id: string,
    status: 'Requested' | 'Countered' | 'Confirmed' | 'Completed' | 'Declined'
  ) => {
    const target = guideBookings.find((b) => b.id === id) as
      | (SavedGuideBooking & { userId?: string; guideOwnerUid?: string })
      | undefined;
    setGuideBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
    appendAudit(
      activeDashboard === 'admin' ? 'Admin' : 'Guide',
      `Guide Booking ${status}`,
      id
    );
    if (
      isVerifiedSession &&
      firebaseUser &&
      (isBootstrappedAdmin ||
        target?.userId === firebaseUser.uid ||
        target?.guideOwnerUid === firebaseUser.uid)
    ) {
      void updateGuideBookingInDb(id, { status }).catch((err) =>
        console.error('Guide booking status DB update error:', err)
      );
    }
  };

  const handleCounterGuideBooking = (
    id: string,
    counterFeeBdt: number,
    counterNote: string
  ) => {
    const target = guideBookings.find((b) => b.id === id) as
      | (SavedGuideBooking & { guideOwnerUid?: string })
      | undefined;
    setGuideBookings((prev) =>
      prev.map((b) =>
        b.id === id
          ? { ...b, counterFeeBdt, counterNote, status: 'Countered' }
          : b
      )
    );
    appendAudit('Guide', `Sent Counter Offer ৳${counterFeeBdt}`, id);
    if (
      isVerifiedSession &&
      firebaseUser &&
      (isBootstrappedAdmin || target?.guideOwnerUid === firebaseUser.uid)
    ) {
      void updateGuideBookingInDb(id, {
        status: 'Countered',
        counterFeeBdt,
        counterNote,
      }).catch((err) => console.error('Guide counter offer DB update error:', err));
    }
  };

  const handleWithdrawEarnings = (withdrawal: GuideWithdrawal) => {
    setGuideWithdrawals((prev) => [withdrawal, ...prev]);
    appendAudit('Guide', `Instant ${withdrawal.method} Withdrawal`, `৳${withdrawal.amountBdt}`);
    if (isVerifiedSession && firebaseUser) {
      void createWithdrawalInDb(firebaseUser.uid, withdrawal).catch((err) =>
        console.error('Withdrawal DB save error:', err)
      );
    }
  };

  const handleUpdateDestinationCondition = (destId: string, liveCondition: string) => {
    setDestinations((prev) =>
      prev.map((d) => (d.id === destId ? { ...d, liveCondition } : d))
    );
    appendAudit('Guide', 'Updated Trail Condition', destId);
  };

  // Admin Operations Handlers
  const handleUpdateDestination = (id: string, patch: Partial<Destination>) => {
    setDestinations((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
    appendAudit('Admin', 'Updated Destination Procedure', id);
  };

  const handleUpdateStay = (id: string, patch: Partial<StayListing>) => {
    const existingStay = stays.find((s) => s.id === id);
    setStays((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
    appendAudit('Admin', 'Updated Stay Compliance', id);
    if (isBootstrappedAdmin && existingStay) {
      void updateStayInDb(existingStay, patch).catch((err) =>
        console.error('Stay update DB error:', err)
      );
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
      (isBootstrappedAdmin ||
        (status === 'Cancelled' && existingBooking?.userId === firebaseUser.uid))
    ) {
      void updateStayBookingInDb(id, { status }).catch((err) =>
        console.error('Stay booking status DB update error:', err)
      );
    }
  };

  const handleAuditStayTransaction = (
    id: string,
    auditStatus: 'Pending Audit' | 'Verified TXN' | 'Flagged'
  ) => {
    setStayBookings((prev) => prev.map((b) => (b.id === id ? { ...b, auditStatus } : b)));
    appendAudit('Admin', `MFS Transaction ${auditStatus}`, id);
    if (isBootstrappedAdmin) {
      void updateStayBookingInDb(id, { auditStatus }).catch((err) =>
        console.error('Stay audit DB update error:', err)
      );
    }
  };

  const handleUpdateGuide = (id: string, patch: Partial<TourGuide>) => {
    setGuides((prev) => prev.map((g) => (g.id === id ? { ...g, ...patch } : g)));
    appendAudit('Admin', 'Updated Guide KYC / Status', id);
    if (isBootstrappedAdmin) {
      void updateGuideInDb(id, patch).catch((err) =>
        console.error('Admin guide update DB error:', err)
      );
    }
  };

  const handleAddGuide = (guide: TourGuide) => {
    setGuides((prev) => [guide, ...prev]);
    appendAudit('Admin', 'Onboarded Guide Applicant', guide.name);
    if (isVerifiedSession && firebaseUser) {
      void registerGuideInDb(firebaseUser.uid, guide, isBootstrappedAdmin).catch((err) =>
        console.error('Register guide DB error:', err)
      );
    }
  };

  const handleUpdateQuoteStatus = (
    id: string,
    status: 'Pending Dispatch' | 'Itinerary Sent' | 'Confirmed'
  ) => {
    setTripQuotes((prev) => prev.map((q) => (q.id === id ? { ...q, status } : q)));
    appendAudit('Admin', `Quote ${status}`, id);
    if (isBootstrappedAdmin) {
      void updateTripQuoteStatusInDb(id, status).catch((err) =>
        console.error('Quote status DB error:', err)
      );
    }
  };

  const handlePublishAlert = (alert: WeatherAlert) => {
    setWeatherAlerts((prev) => [alert, ...prev]);
    appendAudit('Admin', 'Published Safety Broadcast', alert.title);
    if (isBootstrappedAdmin) {
      void publishAlertInDb(alert).catch((err) =>
        console.error('Publish alert DB error:', err)
      );
    }
  };

  const handleToggleUrgentBroadcast = (id: string) => {
    const target = weatherAlerts.find((a) => a.id === id);
    const nextUrgent = !target?.isUrgentBroadcast;
    setWeatherAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, isUrgentBroadcast: nextUrgent } : a))
    );
    appendAudit('Admin', 'Toggled Urgent Top Banner', id);
    if (isBootstrappedAdmin) {
      void toggleUrgentAlertInDb(id, nextUrgent).catch((err) =>
        console.error('Toggle urgent alert DB error:', err)
      );
    }
  };

  const handleRemoveAlert = (id: string) => {
    setWeatherAlerts((prev) => prev.filter((a) => a.id !== id));
    appendAudit('Admin', 'Archived Safety Bulletin', id);
    if (isBootstrappedAdmin) {
      void removeAlertInDb(id).catch((err) =>
        console.error('Remove alert DB error:', err)
      );
    }
  };

  const handleModeratePost = (id: string) => {
    const target = communityPosts.find((p) => p.id === id);
    const nextFlagged = !target?.flagged;
    setCommunityPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, flagged: nextFlagged } : p))
    );
    appendAudit('Admin', 'Moderated Community Post', id);
    if (isBootstrappedAdmin) {
      void updateCommunityPostInDb(id, { flagged: nextFlagged }).catch((err) =>
        console.error('Moderate post DB error:', err)
      );
    }
  };

  const handleRegisterAccountAsGuide = async (data: {
    name: string;
    district: string;
    specialty: string;
    phone: string;
    dailyRateBdt: number;
    nidNumber: string;
  }) => {
    if (!firebaseUser || !firebaseUser.emailVerified) {
      throw new Error('Verified account required to register as a tour guide.');
    }
    const newGuideId = `guide-${firebaseUser.uid.slice(0, 10).toLowerCase()}`;
    const newGuide: TourGuide = {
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
      preferredMfsMethod: userProfile?.preferredMfsMethod || 'bKash',
      preferredMfsNumber: userProfile?.preferredMfsNumber,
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
        activeGuideTab={guideTab}
        onSelectGuideTab={(tab) => {
          setActiveDashboard('guide');
          setGuideTab(tab);
        }}
        activeAdminTab={adminTab}
        onSelectAdminTab={(tab) => {
          setActiveDashboard('admin');
          setAdminTab(tab);
        }}
        accountLabel={accountLabel}
        onOpenAccount={() => setAuthModalOpen(true)}
        onSignOut={handleSignOut}
      />

      {/* Role-isolated Portal Session Indicator Banner */}
      {effectiveRole === 'guide' && activeDashboard === 'guide' && (
        <div className="bg-emerald-900 text-emerald-100 border-b border-emerald-950">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-semibold text-white">
                {lang === 'bn' ? 'ট্যুর গাইড পার্টনার সেশন:' : 'Tour Guide Partner Session:'}
              </span>
              <span>
                {userProfile?.displayName ||
                  guides.find((g) => g.id === activeGuideId)?.name ||
                  'Verified Guide Partner'}
              </span>
              <span className="hidden md:inline text-emerald-300/80">· Isolated Partner Workspace</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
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
              <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
              <span className="font-semibold text-white">
                {lang === 'bn' ? 'অ্যাডমিনিস্ট্রেটর সিকিউর সেশন:' : 'Administrator Privileged Session:'}
              </span>
              <span>{firebaseUser?.email || 'Platform Admin'}</span>
              <span className="hidden md:inline text-purple-300/80">· Full Operations & Safety Authority</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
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
        {!isAuthorizedForDashboard(activeDashboard) ? (
          <AccessRestrictedGuard
            lang={lang}
            currentRole={effectiveRole}
            requiredRole={activeDashboard}
            userDisplayName={userProfile?.displayName || firebaseUser?.displayName}
            userEmail={firebaseUser?.email}
            onNavigateToAuthorized={() => {
              if (effectiveRole === 'admin') setActiveDashboard('admin');
              else if (effectiveRole === 'guide') setActiveDashboard('guide');
              else setActiveDashboard('traveler');
            }}
            onOpenAuthModal={() => setAuthModalOpen(true)}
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
                onBookGuide={handleBookGuide}
                onAcceptGuideCounter={handleAcceptGuideCounter}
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
              />
            )}

            {activeDashboard === 'guide' && (
              <TourGuideDashboard
                lang={lang}
                guides={guides}
                activeGuideId={activeGuideId}
                onSelectActiveGuide={setActiveGuideId}
                onToggleGuideAvailability={handleToggleGuideAvailability}
                onUpdateGuideRates={handleUpdateGuideRates}
                guideBookings={guideBookings}
                onUpdateGuideBookingStatus={handleUpdateGuideBookingStatus}
                onCounterGuideBooking={handleCounterGuideBooking}
                guideWithdrawals={guideWithdrawals}
                onWithdrawEarnings={handleWithdrawEarnings}
                destinations={destinations}
                onUpdateDestinationCondition={handleUpdateDestinationCondition}
                communityPosts={communityPosts}
                onAddReply={handleAddCommunityReply}
                controlledTab={guideTab}
                onTabChange={setGuideTab}
              />
            )}

            {activeDashboard === 'admin' && (
              <AdminDashboard
                lang={lang}
                destinations={destinations}
                onUpdateDestination={handleUpdateDestination}
                stays={stays}
                onUpdateStay={handleUpdateStay}
                stayBookings={stayBookings}
                onUpdateStayBookingStatus={handleUpdateStayBookingStatus}
                onAuditStayTransaction={handleAuditStayTransaction}
                guides={guides}
                onUpdateGuide={handleUpdateGuide}
                onAddGuide={handleAddGuide}
                guideBookings={guideBookings}
                onUpdateGuideBookingStatus={handleUpdateGuideBookingStatus}
                tripQuotes={tripQuotes}
                onUpdateQuoteStatus={handleUpdateQuoteStatus}
                weatherAlerts={weatherAlerts}
                onPublishAlert={handlePublishAlert}
                onToggleUrgentBroadcast={handleToggleUrgentBroadcast}
                onRemoveAlert={handleRemoveAlert}
                communityPosts={communityPosts}
                onModeratePost={handleModeratePost}
                onAddAdminReply={handleAddCommunityReply}
                auditLog={auditLog}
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
              <span className="font-display text-lg font-semibold text-white">BrhomonBD</span>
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
            <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
              House 14, Road 11, Banani, Dhaka 1213, Bangladesh · hello@brhomonbd.com · +880
              1700-482910. Maps powered by Google Maps Platform (subject to{' '}
              <a
                href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-slate-200"
              >
                Google Maps End User Terms
              </a>
              ).
            </p>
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
                  Tour Requests
                </button>
                <button
                  type="button"
                  onClick={() => setGuideTab('checklists')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Checklists &amp; Convoy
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
                  <button
                    type="button"
                    onClick={() => setAuthModalOpen(true)}
                    className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors cursor-pointer"
                  >
                    Guide / Partner Portal
                  </button>
                )}
              </>
            )}
            <span className="text-slate-500">© 2026 BrhomonBD</span>
          </div>
        </div>
      </footer>

      <DestinationModal
        lang={lang}
        destination={activeModalDest}
        isAdded={activeModalDest ? selectedTripIds.includes(activeModalDest.id) : false}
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
      />
    </div>
  );
}
