import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  AdminAuditEntry,
  CommunityPost,
  GuideWithdrawal,
  StayListing,
  TourGuide,
  TripQuoteRequest,
  WeatherAlert,
} from '../data/bangladeshPlatformData';
import { SavedStayBooking } from '../components/StaysSection';
import { SavedGuideBooking } from '../components/GuidesSection';
import { db, handleFirestoreError, OperationType } from '../firebase';

export type AccountRole = 'traveler' | 'guide' | 'admin';

export type HomeDivision =
  | 'Dhaka'
  | 'Chattogram'
  | 'Sylhet'
  | 'Khulna'
  | 'Barishal'
  | 'Rajshahi'
  | 'Rangpur'
  | 'Mymensingh';

export interface UserAccountProfile {
  uid: string;
  displayName: string;
  role: AccountRole;
  homeDivision: HomeDivision;
  guideId?: string;
  verifiedBadge: boolean;
  email: string;
  phone: string;
  nidNumber?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  preferredMfsMethod?: 'bKash' | 'Nagad' | 'Rocket' | 'SSLCommerz' | 'AamarPay';
  preferredMfsNumber?: string;
}

export interface BackendSessionInfo {
  authenticated: boolean;
  uid: string;
  email: string | null;
  emailVerified: boolean;
  name: string | null;
  role: 'admin' | 'member';
  verifiedAt: string;
}

export interface SignedVoucherStamp {
  bookingId: string;
  kind: 'stay' | 'guide';
  verifiedUid: string;
  partnerName: string;
  amountBdt: number;
  issuedAt: string;
  serverStamp: string;
}

const cleanStr = (val: unknown, maxLen: number): string =>
  typeof val === 'string' ? val.trim().slice(0, maxLen) : '';

export async function verifyBackendSession(idToken: string): Promise<BackendSessionInfo> {
  const res = await fetch('/api/auth/session', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });
  if (!res.ok) {
    throw new Error(`Session check failed (${res.status})`);
  }
  return (await res.json()) as BackendSessionInfo;
}

export async function signVoucherOnServer(
  idToken: string,
  payload: {
    bookingId: string;
    kind: 'stay' | 'guide';
    amountBdt: number;
    partnerName: string;
  }
): Promise<SignedVoucherStamp> {
  const res = await fetch('/api/vouchers/sign', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`Voucher signing failed (${res.status})`);
  }
  return (await res.json()) as SignedVoucherStamp;
}

export async function loadUserAccountProfile(uid: string): Promise<UserAccountProfile | null> {
  const pubPath = `users/${uid}`;
  const privPath = `users/${uid}/private/info`;
  try {
    const pubSnap = await getDoc(doc(db, 'users', uid));
    if (!pubSnap.exists()) return null;
    const pubData = pubSnap.data();

    let privData: Record<string, unknown> = {};
    try {
      const privSnap = await getDoc(doc(db, 'users', uid, 'private', 'info'));
      if (privSnap.exists()) {
        privData = privSnap.data() as Record<string, unknown>;
      }
    } catch (privErr) {
      handleFirestoreError(privErr, OperationType.GET, privPath);
    }

    return {
      uid,
      displayName: cleanStr(pubData.displayName, 120) || 'Traveler Member',
      role: pubData.role === 'guide' ? 'guide' : 'traveler',
      homeDivision: (cleanStr(pubData.homeDivision, 32) as HomeDivision) || 'Dhaka',
      guideId: cleanStr(pubData.guideId, 128) || undefined,
      verifiedBadge: Boolean(pubData.verifiedBadge),
      email: cleanStr(privData.email, 160),
      phone: cleanStr(privData.phone, 24),
      nidNumber: cleanStr(privData.nidNumber, 40) || undefined,
      emergencyContactName: cleanStr(privData.emergencyContactName, 120) || undefined,
      emergencyContactPhone: cleanStr(privData.emergencyContactPhone, 24) || undefined,
      preferredMfsMethod:
        (cleanStr(privData.preferredMfsMethod, 20) as UserAccountProfile['preferredMfsMethod']) ||
        'bKash',
      preferredMfsNumber: cleanStr(privData.preferredMfsNumber, 24) || undefined,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, pubPath);
  }
}

export async function saveUserAccountProfile(profile: UserAccountProfile): Promise<void> {
  const pubRef = doc(db, 'users', profile.uid);
  const privRef = doc(db, 'users', profile.uid, 'private', 'info');

  try {
    const existingPub = await getDoc(pubRef);
    if (!existingPub.exists()) {
      const pubPayload: Record<string, unknown> = {
        uid: profile.uid,
        displayName: cleanStr(profile.displayName, 120) || 'BrhomonBD Member',
        role: profile.role === 'guide' ? 'guide' : 'traveler',
        homeDivision: profile.homeDivision || 'Dhaka',
        verifiedBadge: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (profile.guideId) {
        pubPayload.guideId = cleanStr(profile.guideId, 128);
      }
      await setDoc(pubRef, pubPayload);
    } else {
      const updatePub: Record<string, unknown> = {
        displayName: cleanStr(profile.displayName, 120) || 'BrhomonBD Member',
        role: profile.role === 'guide' ? 'guide' : 'traveler',
        homeDivision: profile.homeDivision || 'Dhaka',
        updatedAt: serverTimestamp(),
      };
      if (profile.guideId) {
        updatePub.guideId = cleanStr(profile.guideId, 128);
      }
      await updateDoc(pubRef, updatePub);
    }

    const existingPriv = await getDoc(privRef);
    const privBase: Record<string, unknown> = {
      uid: profile.uid,
      email: cleanStr(profile.email, 160),
      phone: cleanStr(profile.phone, 24) || '+880 1700-000000',
      nidNumber: cleanStr(profile.nidNumber, 40),
      emergencyContactName: cleanStr(profile.emergencyContactName, 120),
      emergencyContactPhone: cleanStr(profile.emergencyContactPhone, 24),
      preferredMfsMethod: profile.preferredMfsMethod || 'bKash',
      preferredMfsNumber: cleanStr(profile.preferredMfsNumber, 24),
      updatedAt: serverTimestamp(),
    };

    if (!existingPriv.exists()) {
      await setDoc(privRef, { ...privBase, createdAt: serverTimestamp() });
    } else {
      await updateDoc(privRef, privBase);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${profile.uid}`);
  }
}

export async function createStayBookingInDb(
  uid: string,
  booking: SavedStayBooking
): Promise<void> {
  const path = `stayBookings/${booking.id}`;
  try {
    await setDoc(doc(db, 'stayBookings', booking.id), {
      id: cleanStr(booking.id, 64),
      userId: uid,
      stayName: cleanStr(booking.stayName, 160),
      location: cleanStr(booking.location, 160),
      checkInDate: cleanStr(booking.checkInDate, 20),
      nights: Math.min(60, Math.max(1, Number(booking.nights) || 1)),
      includeMeals: Boolean(booking.includeMeals),
      paymentMethod: cleanStr(booking.paymentMethod, 32),
      advancePaidBdt: Math.max(0, Number(booking.advancePaidBdt) || 0),
      totalBdt: Math.max(100, Number(booking.totalBdt) || 100),
      transactionId: cleanStr(booking.transactionId, 64),
      walletMasked: cleanStr(booking.walletMasked, 32),
      voucherCode: cleanStr(booking.voucherCode, 32),
      auditStatus: 'Pending Audit',
      status: 'Confirmed',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateStayBookingInDb(
  bookingId: string,
  patch: Partial<Pick<SavedStayBooking, 'status' | 'auditStatus'>>
): Promise<void> {
  const path = `stayBookings/${bookingId}`;
  try {
    await updateDoc(doc(db, 'stayBookings', bookingId), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function createGuideBookingInDb(
  uid: string,
  booking: SavedGuideBooking & { guideOwnerUid?: string }
): Promise<void> {
  const path = `guideBookings/${booking.id}`;
  try {
    await setDoc(doc(db, 'guideBookings', booking.id), {
      id: cleanStr(booking.id, 64),
      userId: uid,
      guideId: cleanStr(booking.guideId || 'guide-kyaw', 128),
      guideOwnerUid: cleanStr(booking.guideOwnerUid || uid, 128),
      guideName: cleanStr(booking.guideName, 120),
      travelerName: cleanStr(booking.travelerName || 'Traveler Member', 120),
      travelerPhone: cleanStr(booking.travelerPhone || '+880 1700-000000', 24),
      tripDate: cleanStr(booking.tripDate, 20),
      groupSize: Math.min(50, Math.max(1, Number(booking.groupSize) || 1)),
      meetupLocation: cleanStr(booking.meetupLocation, 160),
      district: cleanStr(booking.district, 120),
      phone: cleanStr(booking.phone, 24),
      packageType: cleanStr(booking.packageType, 160),
      offeredFeeBdt: Math.max(500, Number(booking.offeredFeeBdt) || 1500),
      rateBdt: Math.max(500, Number(booking.rateBdt) || 1500),
      voucherCode: cleanStr(booking.voucherCode || `VCH-${booking.id}`, 32),
      status: 'Requested',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateGuideBookingInDb(
  bookingId: string,
  patch: Partial<Pick<SavedGuideBooking, 'status' | 'rateBdt' | 'counterFeeBdt' | 'counterNote'>>
): Promise<void> {
  const path = `guideBookings/${bookingId}`;
  try {
    await updateDoc(doc(db, 'guideBookings', bookingId), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function createWithdrawalInDb(
  uid: string,
  w: GuideWithdrawal
): Promise<void> {
  const path = `guideWithdrawals/${w.id}`;
  try {
    await setDoc(doc(db, 'guideWithdrawals', w.id), {
      id: cleanStr(w.id, 64),
      userId: uid,
      guideId: cleanStr(w.guideId, 128),
      method: w.method,
      accountNumber: cleanStr(w.accountNumber, 24),
      amountBdt: Math.min(200000, Math.max(100, Number(w.amountBdt) || 100)),
      timestamp: cleanStr(w.timestamp, 32),
      status: 'Settled Instant',
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function createTripQuoteInDb(
  uid: string,
  q: TripQuoteRequest
): Promise<void> {
  const path = `tripQuotes/${q.id}`;
  try {
    await setDoc(doc(db, 'tripQuotes', q.id), {
      id: cleanStr(q.id, 64),
      userId: uid,
      fullName: cleanStr(q.fullName, 120),
      email: cleanStr(q.email, 160),
      phone: cleanStr(q.phone, 24),
      departureHub: cleanStr(q.departureHub, 64),
      preferredMonth: cleanStr(q.preferredMonth, 40),
      travelers: Math.min(50, Math.max(1, Number(q.travelers) || 1)),
      comfortTier: cleanStr(q.comfortTier, 80),
      destinations: q.destinations.slice(0, 10).map((d) => cleanStr(d, 80)),
      totalBdt: Math.max(500, Number(q.totalBdt) || 500),
      notes: cleanStr(q.notes, 600),
      status: 'Pending Dispatch',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateTripQuoteStatusInDb(
  quoteId: string,
  status: TripQuoteRequest['status']
): Promise<void> {
  const path = `tripQuotes/${quoteId}`;
  try {
    await updateDoc(doc(db, 'tripQuotes', quoteId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function registerGuideInDb(
  ownerUid: string,
  guide: TourGuide,
  adminDirect: boolean
): Promise<void> {
  const path = `guides/${guide.id}`;
  try {
    await setDoc(doc(db, 'guides', guide.id), {
      id: cleanStr(guide.id, 128),
      ownerUid,
      name: cleanStr(guide.name, 120),
      nameBn: cleanStr(guide.nameBn, 120),
      district: cleanStr(guide.district, 120),
      destinationId: cleanStr(guide.destinationId, 128),
      specialty: cleanStr(guide.specialty, 240),
      languages: guide.languages.slice(0, 10),
      nidVerified: adminDirect ? guide.nidVerified : false,
      nidNumber: cleanStr(guide.nidNumber, 40),
      touristPoliceCleared: adminDirect ? guide.touristPoliceCleared : false,
      policeClearanceId: cleanStr(guide.policeClearanceId, 40),
      indigenousResidentBadge: guide.indigenousResidentBadge ?? null,
      communityCert: guide.communityCert ?? null,
      dailyRateBdt: Math.max(500, guide.dailyRateBdt),
      packageRateBdt: Math.max(500, guide.packageRateBdt),
      packageLabel: cleanStr(guide.packageLabel, 160),
      rating: adminDirect ? guide.rating : 5,
      tripsCompleted: adminDirect ? guide.tripsCompleted : 0,
      phone: cleanStr(guide.phone, 24),
      availableThisWeek: Boolean(guide.availableThisWeek),
      status: adminDirect ? guide.status : 'Pending Review',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateGuideInDb(
  guideId: string,
  patch: Partial<TourGuide>
): Promise<void> {
  const path = `guides/${guideId}`;
  try {
    await updateDoc(doc(db, 'guides', guideId), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateStayInDb(
  stay: StayListing,
  patch: Partial<StayListing>
): Promise<void> {
  const path = `stays/${stay.id}`;
  try {
    await setDoc(
      doc(db, 'stays', stay.id),
      {
        ...stay,
        ...patch,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function publishAlertInDb(alert: WeatherAlert): Promise<void> {
  const path = `weatherAlerts/${alert.id}`;
  try {
    await setDoc(doc(db, 'weatherAlerts', alert.id), {
      id: cleanStr(alert.id, 64),
      region: cleanStr(alert.region, 120),
      severity: alert.severity,
      title: cleanStr(alert.title, 180),
      issuedBy: cleanStr(alert.issuedBy, 120),
      detail: cleanStr(alert.detail, 600),
      updatedAt: cleanStr(alert.updatedAt, 64),
      isUrgentBroadcast: Boolean(alert.isUrgentBroadcast),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function toggleUrgentAlertInDb(
  alertId: string,
  isUrgentBroadcast: boolean
): Promise<void> {
  const path = `weatherAlerts/${alertId}`;
  try {
    await updateDoc(doc(db, 'weatherAlerts', alertId), { isUrgentBroadcast });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function removeAlertInDb(alertId: string): Promise<void> {
  const path = `weatherAlerts/${alertId}`;
  try {
    await deleteDoc(doc(db, 'weatherAlerts', alertId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function createCommunityPostInDb(
  authorUid: string,
  post: CommunityPost
): Promise<void> {
  const path = `communityPosts/${post.id}`;
  try {
    await setDoc(doc(db, 'communityPosts', post.id), {
      id: cleanStr(post.id, 64),
      authorUid,
      author: cleanStr(post.author, 120),
      badge: cleanStr(post.badge, 64),
      region: cleanStr(post.region, 120),
      question: cleanStr(post.question, 600),
      timestamp: cleanStr(post.timestamp, 64),
      replies: [],
      flagged: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateCommunityPostInDb(
  postId: string,
  patch: Partial<Pick<CommunityPost, 'replies' | 'flagged'>>
): Promise<void> {
  const path = `communityPosts/${postId}`;
  try {
    await updateDoc(doc(db, 'communityPosts', postId), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function writeAuditLogInDb(
  actorUid: string,
  entry: AdminAuditEntry
): Promise<void> {
  const path = `auditLogs/${entry.id}`;
  try {
    await setDoc(doc(db, 'auditLogs', entry.id), {
      id: cleanStr(entry.id, 64),
      actorUid,
      actor: cleanStr(entry.actor, 80),
      action: cleanStr(entry.action, 140),
      target: cleanStr(entry.target, 160),
      timestamp: cleanStr(entry.timestamp, 40),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function seedInitialDatabaseCatalogIfAdmin(
  adminUid: string,
  guides: TourGuide[],
  stays: StayListing[],
  weatherAlerts: WeatherAlert[]
): Promise<void> {
  try {
    const batch = writeBatch(db);
    guides.forEach((g) => {
      batch.set(
        doc(db, 'guides', g.id),
        {
          ...g,
          ownerUid: adminUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    });
    stays.forEach((s) => {
      batch.set(
        doc(db, 'stays', s.id),
        {
          ...s,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    });
    weatherAlerts.forEach((a) => {
      batch.set(
        doc(db, 'weatherAlerts', a.id),
        {
          ...a,
          isUrgentBroadcast: Boolean(a.isUrgentBroadcast),
          createdAt: serverTimestamp(),
        },
        { merge: true }
      );
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'catalog_seed');
  }
}

export function subscribeStayBookings(
  uid: string,
  isAdmin: boolean,
  onData: (rows: SavedStayBooking[]) => void
): () => void {
  const q = isAdmin
    ? query(collection(db, 'stayBookings'))
    : query(collection(db, 'stayBookings'), where('userId', '==', uid));

  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as SavedStayBooking);
      onData(items);
    },
    (err) => {
      handleFirestoreError(err, OperationType.LIST, 'stayBookings');
    }
  );
}

export function subscribeGuideBookings(
  uid: string,
  isAdmin: boolean,
  onData: (rows: SavedGuideBooking[]) => void
): () => void {
  if (isAdmin) {
    return onSnapshot(
      collection(db, 'guideBookings'),
      (snap) => {
        onData(snap.docs.map((d) => d.data() as SavedGuideBooking));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'guideBookings')
    );
  }

  let asTraveler: SavedGuideBooking[] = [];
  let asGuide: SavedGuideBooking[] = [];
  const mergeAndEmit = () => {
    const map = new Map<string, SavedGuideBooking>();
    for (const row of asTraveler) map.set(row.id, row);
    for (const row of asGuide) map.set(row.id, row);
    onData(Array.from(map.values()));
  };

  const unsub1 = onSnapshot(
    query(collection(db, 'guideBookings'), where('userId', '==', uid)),
    (snap) => {
      asTraveler = snap.docs.map((d) => d.data() as SavedGuideBooking);
      mergeAndEmit();
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'guideBookings(userId)')
  );

  const unsub2 = onSnapshot(
    query(collection(db, 'guideBookings'), where('guideOwnerUid', '==', uid)),
    (snap) => {
      asGuide = snap.docs.map((d) => d.data() as SavedGuideBooking);
      mergeAndEmit();
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'guideBookings(guideOwnerUid)')
  );

  return () => {
    unsub1();
    unsub2();
  };
}

export function subscribeTripQuotes(
  uid: string,
  isAdmin: boolean,
  onData: (rows: TripQuoteRequest[]) => void
): () => void {
  const q = isAdmin
    ? query(collection(db, 'tripQuotes'))
    : query(collection(db, 'tripQuotes'), where('userId', '==', uid));

  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as TripQuoteRequest));
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'tripQuotes')
  );
}

export function subscribeWithdrawals(
  uid: string,
  isAdmin: boolean,
  onData: (rows: GuideWithdrawal[]) => void
): () => void {
  const q = isAdmin
    ? query(collection(db, 'guideWithdrawals'))
    : query(collection(db, 'guideWithdrawals'), where('userId', '==', uid));

  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as GuideWithdrawal));
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'guideWithdrawals')
  );
}

export function subscribePublicAndUserGuides(
  uid: string | null,
  isAdmin: boolean,
  onData: (rows: TourGuide[]) => void
): () => void {
  if (isAdmin) {
    return onSnapshot(
      collection(db, 'guides'),
      (snap) => {
        onData(snap.docs.map((d) => d.data() as TourGuide));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'guides(admin)')
    );
  }

  let activeList: TourGuide[] = [];
  let ownedList: TourGuide[] = [];
  const mergeAndEmit = () => {
    const map = new Map<string, TourGuide>();
    for (const g of activeList) map.set(g.id, g);
    for (const g of ownedList) map.set(g.id, g);
    onData(Array.from(map.values()));
  };

  const unsubActive = onSnapshot(
    query(collection(db, 'guides'), where('status', '==', 'Active')),
    (snap) => {
      activeList = snap.docs.map((d) => d.data() as TourGuide);
      mergeAndEmit();
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'guides(Active)')
  );

  let unsubOwned = () => {};
  if (uid) {
    unsubOwned = onSnapshot(
      query(collection(db, 'guides'), where('ownerUid', '==', uid)),
      (snap) => {
        ownedList = snap.docs.map((d) => d.data() as TourGuide);
        mergeAndEmit();
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'guides(owner)')
    );
  }

  return () => {
    unsubActive();
    unsubOwned();
  };
}

export function subscribeWeatherAlerts(onData: (rows: WeatherAlert[]) => void): () => void {
  return onSnapshot(
    query(
      collection(db, 'weatherAlerts'),
      where('severity', 'in', ['Advisory', 'Watch', 'Clear'])
    ),
    (snap) => {
      onData(snap.docs.map((d) => d.data() as WeatherAlert));
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'weatherAlerts')
  );
}

export function subscribeCommunityPosts(
  isAdmin: boolean,
  onData: (rows: CommunityPost[]) => void
): () => void {
  const q = isAdmin
    ? query(collection(db, 'communityPosts'))
    : query(collection(db, 'communityPosts'), where('flagged', '==', false));

  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as CommunityPost));
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'communityPosts')
  );
}

export function subscribeStays(
  isAdmin: boolean,
  onData: (rows: StayListing[]) => void
): () => void {
  const q = isAdmin
    ? query(collection(db, 'stays'))
    : query(collection(db, 'stays'), where('approved', '==', true));

  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as StayListing));
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'stays')
  );
}

export function subscribeAuditLogs(onData: (rows: AdminAuditEntry[]) => void): () => void {
  return onSnapshot(
    collection(db, 'auditLogs'),
    (snap) => {
      const items = snap.docs.map((d) => d.data() as AdminAuditEntry);
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'auditLogs')
  );
}
