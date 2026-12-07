import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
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
  OpenTravelerRequest,
  StayListing,
  TourGuide,
  TripQuoteRequest,
  WeatherAlert,
} from '../data/bangladeshPlatformData';
import { Destination } from '../data/destinations';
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

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      out[k] = v;
    }
  }
  return out;
}

function timestampMillis(val: unknown): number {
  if (!val) return 0;
  if (typeof val === 'object' && val !== null && 'toMillis' in val) {
    const fn = (val as { toMillis?: () => number }).toMillis;
    if (typeof fn === 'function') return fn.call(val);
  }
  if (typeof val === 'number') return val;
  if (typeof val === 'string') {
    const parsed = Date.parse(val);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

function formatCreatedAtLabel(val: unknown, fallback = 'Recent'): string {
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val !== null && 'toDate' in val) {
    const fn = (val as { toDate?: () => Date }).toDate;
    if (typeof fn === 'function') {
      return fn.call(val).toLocaleString([], {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  }
  return fallback;
}

export interface DestinationConditionDoc {
  id: string;
  liveCondition: string;
  crowdMeter: Destination['crowdMeter'];
  permitRules: string[];
}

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
    let isAllowlistedAdmin = false;
    try {
      const adminSnap = await getDoc(doc(db, 'admins', uid));
      isAllowlistedAdmin = adminSnap.exists();
    } catch {
      isAllowlistedAdmin = false;
    }

    const pubSnap = await getDoc(doc(db, 'users', uid));
    if (!pubSnap.exists()) {
      if (isAllowlistedAdmin) {
        return {
          uid,
          displayName: 'Platform Admin',
          role: 'admin',
          homeDivision: 'Dhaka',
          verifiedBadge: true,
          email: '',
          phone: '',
        };
      }
      return null;
    }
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
      role: isAllowlistedAdmin ? 'admin' : pubData.role === 'guide' ? 'guide' : 'traveler',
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
        displayName: cleanStr(profile.displayName, 120) || 'BhromonBangladesh Member',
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
        displayName: cleanStr(profile.displayName, 120) || 'BhromonBangladesh Member',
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
    const payload: Record<string, unknown> = {
      id: cleanStr(booking.id, 64),
      userId: cleanStr(booking.userId || uid, 128),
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
      offeredFeeBdt: Math.min(200000, Math.max(500, Number(booking.offeredFeeBdt) || 1500)),
      rateBdt: Math.min(200000, Math.max(500, Number(booking.rateBdt) || 1500)),
      voucherCode: cleanStr(booking.voucherCode || `VCH-${booking.id}`, 32),
      status: booking.status === 'Guide Proposal' ? 'Guide Proposal' : 'Requested',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (booking.durationDays) {
      payload.durationDays = Math.min(30, Math.max(1, Number(booking.durationDays) || 1));
    }
    if (booking.initiatedBy) {
      payload.initiatedBy = booking.initiatedBy;
    }
    if (booking.openRequestId) {
      payload.openRequestId = cleanStr(booking.openRequestId, 64);
    }
    if (booking.counterFeeBdt) {
      payload.counterFeeBdt = Math.min(200000, Math.max(500, Number(booking.counterFeeBdt)));
    }
    if (booking.counterNote) {
      payload.counterNote = cleanStr(booking.counterNote, 240);
    }
    if (booking.negotiationHistory) {
      payload.negotiationHistory = booking.negotiationHistory.slice(0, 20);
    }
    if (booking.logisticsBreakdown) {
      payload.logisticsBreakdown = booking.logisticsBreakdown;
    }
    if (booking.chatMessages) {
      payload.chatMessages = booking.chatMessages.slice(0, 40);
    }
    await setDoc(doc(db, 'guideBookings', booking.id), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateGuideBookingInDb(
  bookingId: string,
  patch: Partial<
    Pick<
      SavedGuideBooking,
      | 'status'
      | 'rateBdt'
      | 'offeredFeeBdt'
      | 'counterFeeBdt'
      | 'counterNote'
      | 'negotiationHistory'
      | 'logisticsBreakdown'
      | 'chatMessages'
    >
  >
): Promise<void> {
  const path = `guideBookings/${bookingId}`;
  try {
    const cleanPatch: Record<string, unknown> = { ...stripUndefined(patch as Record<string, unknown>) };
    if (typeof patch.counterNote === 'string') {
      cleanPatch.counterNote = cleanStr(patch.counterNote, 240);
    }
    if (typeof patch.rateBdt === 'number') {
      cleanPatch.rateBdt = Math.min(200000, Math.max(500, Math.round(patch.rateBdt)));
    }
    if (typeof patch.offeredFeeBdt === 'number') {
      cleanPatch.offeredFeeBdt = Math.min(200000, Math.max(500, Math.round(patch.offeredFeeBdt)));
    }
    if (typeof patch.counterFeeBdt === 'number') {
      cleanPatch.counterFeeBdt = Math.min(200000, Math.max(500, Math.round(patch.counterFeeBdt)));
    }
    if (Array.isArray(patch.negotiationHistory)) {
      cleanPatch.negotiationHistory = patch.negotiationHistory.slice(-20);
    }
    if (Array.isArray(patch.chatMessages)) {
      cleanPatch.chatMessages = patch.chatMessages.slice(-40);
    }
    await updateDoc(doc(db, 'guideBookings', bookingId), {
      ...cleanPatch,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function createOpenTourRequestInDb(
  uid: string,
  req: OpenTravelerRequest
): Promise<void> {
  const path = `openTourRequests/${req.id}`;
  try {
    await setDoc(doc(db, 'openTourRequests', req.id), {
      id: cleanStr(req.id, 64),
      userId: uid,
      travelerAlias: cleanStr(req.travelerAlias, 120),
      district: cleanStr(req.district, 120),
      destinationName: cleanStr(req.destinationName, 160),
      preferredDate: cleanStr(req.preferredDate, 20),
      durationDays: Math.min(30, Math.max(1, Number(req.durationDays) || 1)),
      groupSize: Math.min(50, Math.max(1, Number(req.groupSize) || 1)),
      budgetDailyBdt: Math.min(200000, Math.max(500, Number(req.budgetDailyBdt) || 1500)),
      packagePreference: req.packagePreference,
      meetupPoint: cleanStr(req.meetupPoint, 160),
      notes: cleanStr(req.notes, 600),
      status: 'Open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateOpenTourRequestStatusInDb(
  requestId: string,
  status: OpenTravelerRequest['status']
): Promise<void> {
  const path = `openTourRequests/${requestId}`;
  try {
    await updateDoc(doc(db, 'openTourRequests', requestId), {
      status,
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
      ...stripUndefined(patch as Record<string, unknown>),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

function sanitizeStayPayload(stay: StayListing): Record<string, unknown> {
  const methods = (stay.acceptedMethods || ['bKash'])
    .filter((m) => ['bKash', 'Nagad', 'Rocket', 'SSLCommerz', 'AamarPay'].includes(m))
    .slice(0, 5);
  return {
    id: cleanStr(stay.id, 128),
    name: cleanStr(stay.name, 160) || 'Eco Stay',
    nameBn: cleanStr(stay.nameBn, 160) || cleanStr(stay.name, 160) || 'ইকো স্টে',
    category: stay.category,
    destinationId: cleanStr(stay.destinationId, 128) || 'sajek-valley',
    locationLabel: cleanStr(stay.locationLabel, 160) || 'Bangladesh',
    pricePerNightBdt: Math.max(500, Number(stay.pricePerNightBdt) || 1500),
    advancePercent: Math.min(100, Math.max(10, Number(stay.advancePercent) || 30)),
    generatorBackup: Boolean(stay.generatorBackup),
    hotWaterGeyser: Boolean(stay.hotWaterGeyser),
    coupleFamilyFriendly: Boolean(stay.coupleFamilyFriendly),
    indigenousMealPackage: Boolean(stay.indigenousMealPackage),
    mealHighlight: cleanStr(stay.mealHighlight, 200) || 'Traditional local meal available',
    roomsAvailable: Math.max(0, Number(stay.roomsAvailable) || 0),
    hostName: cleanStr(stay.hostName, 120) || 'Verified Local Host',
    acceptedMethods: methods.length > 0 ? methods : ['bKash'],
    approved: Boolean(stay.approved),
    updatedAt: serverTimestamp(),
  };
}

export async function updateStayInDb(
  stay: StayListing,
  patch: Partial<StayListing>
): Promise<void> {
  const path = `stays/${stay.id}`;
  try {
    const merged: StayListing = { ...stay, ...patch };
    await setDoc(doc(db, 'stays', stay.id), sanitizeStayPayload(merged));
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function upsertDestinationConditionInDb(
  dest: Pick<Destination, 'id' | 'liveCondition' | 'crowdMeter' | 'permitRules'>
): Promise<void> {
  const path = `destinationConditions/${dest.id}`;
  const cleanedRules = (dest.permitRules || [])
    .map((r) => cleanStr(r, 240))
    .filter((r) => r.length > 0)
    .slice(0, 12);
  if (cleanedRules.length === 0) {
    cleanedRules.push('Carry original NID / Passport at regional tourist checkpoints.');
  }
  try {
    await setDoc(doc(db, 'destinationConditions', dest.id), {
      id: cleanStr(dest.id, 128),
      liveCondition: cleanStr(dest.liveCondition, 400) || 'Normal Seasonal Access',
      crowdMeter: dest.crowdMeter,
      permitRules: cleanedRules,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function updateDestinationLiveConditionInDb(
  destId: string,
  liveCondition: string,
  fallback?: Pick<Destination, 'crowdMeter' | 'permitRules'>
): Promise<void> {
  const path = `destinationConditions/${destId}`;
  const cleanNote = cleanStr(liveCondition, 400) || 'Trail status updated';
  try {
    const ref = doc(db, 'destinationConditions', destId);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        liveCondition: cleanNote,
        updatedAt: serverTimestamp(),
      });
    } else {
      const cleanedRules = (fallback?.permitRules || [])
        .map((r) => cleanStr(r, 240))
        .filter((r) => r.length > 0)
        .slice(0, 12);
      if (cleanedRules.length === 0) {
        cleanedRules.push('Carry original NID / Passport at regional tourist checkpoints.');
      }
      await setDoc(ref, {
        id: cleanStr(destId, 128),
        liveCondition: cleanNote,
        crowdMeter: fallback?.crowdMeter || 'Moderate',
        permitRules: cleanedRules,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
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
      ...stripUndefined(patch as Record<string, unknown>),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteCommunityPostInDb(postId: string): Promise<void> {
  const path = `communityPosts/${postId}`;
  try {
    await deleteDoc(doc(db, 'communityPosts', postId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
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
      actor: cleanStr(entry.actor, 80) || 'Admin',
      action: cleanStr(entry.action, 140) || 'Admin Action',
      target: cleanStr(entry.target, 160) || 'Platform',
      timestamp: cleanStr(entry.timestamp, 40) || 'Now',
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function seedInitialDatabaseCatalogIfAdmin(params: {
  adminUid: string;
  guides: TourGuide[];
  stays: StayListing[];
  weatherAlerts: WeatherAlert[];
  destinations: Destination[];
  communityPosts: CommunityPost[];
  stayBookings: SavedStayBooking[];
  guideBookings: SavedGuideBooking[];
  openTourRequests: OpenTravelerRequest[];
  tripQuotes: TripQuoteRequest[];
}): Promise<void> {
  const {
    adminUid,
    guides,
    stays,
    weatherAlerts,
    destinations,
    communityPosts,
    stayBookings,
    guideBookings,
    openTourRequests,
    tripQuotes,
  } = params;

  try {
    const [
      guidesSnap,
      staysSnap,
      destSnap,
      alertsSnap,
      postsSnap,
      stayBookingsSnap,
      guideBookingsSnap,
      openReqSnap,
      quotesSnap,
      auditSnap,
    ] = await Promise.all([
      getDocs(query(collection(db, 'guides'), limit(1))),
      getDocs(query(collection(db, 'stays'), limit(1))),
      getDocs(query(collection(db, 'destinationConditions'), limit(1))),
      getDocs(query(collection(db, 'weatherAlerts'), limit(1))),
      getDocs(query(collection(db, 'communityPosts'), limit(1))),
      getDocs(query(collection(db, 'stayBookings'), limit(1))),
      getDocs(query(collection(db, 'guideBookings'), limit(1))),
      getDocs(query(collection(db, 'openTourRequests'), limit(1))),
      getDocs(query(collection(db, 'tripQuotes'), limit(1))),
      getDocs(query(collection(db, 'auditLogs'), limit(1))),
    ]);

    const batch = writeBatch(db);
    let writeCount = 0;

    if (guidesSnap.empty) {
      guides.forEach((g) => {
        batch.set(doc(db, 'guides', g.id), {
          id: cleanStr(g.id, 128),
          ownerUid: adminUid,
          name: cleanStr(g.name, 120),
          nameBn: cleanStr(g.nameBn, 120),
          district: cleanStr(g.district, 120),
          destinationId: cleanStr(g.destinationId, 128),
          specialty: cleanStr(g.specialty, 240),
          languages: g.languages.slice(0, 10),
          nidVerified: Boolean(g.nidVerified),
          nidNumber: cleanStr(g.nidNumber, 40),
          touristPoliceCleared: Boolean(g.touristPoliceCleared),
          policeClearanceId: cleanStr(g.policeClearanceId, 40),
          indigenousResidentBadge: g.indigenousResidentBadge ?? null,
          communityCert: g.communityCert ?? null,
          dailyRateBdt: Math.max(500, g.dailyRateBdt),
          packageRateBdt: Math.max(500, g.packageRateBdt),
          packageLabel: cleanStr(g.packageLabel, 160),
          rating: g.rating,
          tripsCompleted: g.tripsCompleted,
          phone: cleanStr(g.phone, 24),
          availableThisWeek: Boolean(g.availableThisWeek),
          status: g.status,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        writeCount++;
      });
    }

    if (staysSnap.empty) {
      stays.forEach((s) => {
        batch.set(doc(db, 'stays', s.id), sanitizeStayPayload(s));
        writeCount++;
      });
    }

    if (destSnap.empty) {
      destinations.forEach((d) => {
        const rules = d.permitRules
          .map((r) => cleanStr(r, 240))
          .filter(Boolean)
          .slice(0, 12);
        batch.set(doc(db, 'destinationConditions', d.id), {
          id: cleanStr(d.id, 128),
          liveCondition: cleanStr(d.liveCondition, 400) || 'Normal Seasonal Access',
          crowdMeter: d.crowdMeter,
          permitRules:
            rules.length > 0 ? rules : ['Carry valid NID / Passport at checkposts.'],
          updatedAt: serverTimestamp(),
        });
        writeCount++;
      });
    }

    const isFreshWorkspace = auditSnap.empty;

    if (alertsSnap.empty && isFreshWorkspace) {
      weatherAlerts.forEach((a) => {
        batch.set(doc(db, 'weatherAlerts', a.id), {
          id: cleanStr(a.id, 64),
          region: cleanStr(a.region, 120),
          severity: a.severity,
          title: cleanStr(a.title, 180),
          issuedBy: cleanStr(a.issuedBy, 120),
          detail: cleanStr(a.detail, 600),
          updatedAt: cleanStr(a.updatedAt, 64),
          isUrgentBroadcast: Boolean(a.isUrgentBroadcast),
          createdAt: serverTimestamp(),
        });
        writeCount++;
      });
    }

    if (postsSnap.empty && isFreshWorkspace) {
      communityPosts.forEach((p) => {
        batch.set(doc(db, 'communityPosts', p.id), {
          id: cleanStr(p.id, 64),
          authorUid: adminUid,
          author: cleanStr(p.author, 120),
          badge: cleanStr(p.badge, 64),
          region: cleanStr(p.region, 120),
          question: cleanStr(p.question, 600),
          timestamp: cleanStr(p.timestamp, 64),
          replies: (p.replies || []).slice(0, 50),
          flagged: Boolean(p.flagged),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        writeCount++;
      });
    }

    if (stayBookingsSnap.empty && isFreshWorkspace) {
      stayBookings.forEach((b) => {
        batch.set(doc(db, 'stayBookings', b.id), {
          id: cleanStr(b.id, 64),
          userId: adminUid,
          stayName: cleanStr(b.stayName, 160),
          location: cleanStr(b.location, 160),
          checkInDate: cleanStr(b.checkInDate, 20),
          nights: Math.min(60, Math.max(1, Number(b.nights) || 1)),
          includeMeals: Boolean(b.includeMeals),
          paymentMethod: cleanStr(b.paymentMethod, 32),
          advancePaidBdt: Math.max(0, Number(b.advancePaidBdt) || 0),
          totalBdt: Math.max(100, Number(b.totalBdt) || 100),
          transactionId: cleanStr(b.transactionId, 64),
          walletMasked: cleanStr(b.walletMasked, 32),
          voucherCode: cleanStr(b.voucherCode, 32),
          auditStatus: b.auditStatus,
          status: b.status,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        writeCount++;
      });
    }

    if (guideBookingsSnap.empty && isFreshWorkspace) {
      guideBookings.forEach((b) => {
        batch.set(doc(db, 'guideBookings', b.id), {
          id: cleanStr(b.id, 64),
          userId: adminUid,
          guideId: cleanStr(b.guideId, 128),
          guideOwnerUid: adminUid,
          guideName: cleanStr(b.guideName, 120),
          travelerName: cleanStr(b.travelerName || 'Traveler Member', 120),
          travelerPhone: cleanStr(b.travelerPhone || '+880 1700-000000', 24),
          tripDate: cleanStr(b.tripDate, 20),
          groupSize: Math.min(50, Math.max(1, Number(b.groupSize) || 1)),
          meetupLocation: cleanStr(b.meetupLocation, 160),
          district: cleanStr(b.district, 120),
          phone: cleanStr(b.phone, 24),
          packageType: cleanStr(b.packageType, 160),
          offeredFeeBdt: Math.min(200000, Math.max(500, Number(b.offeredFeeBdt) || 1500)),
          rateBdt: Math.min(200000, Math.max(500, Number(b.rateBdt) || 1500)),
          voucherCode: cleanStr(b.voucherCode || `VCH-${b.id}`, 32),
          status: b.status,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        writeCount++;
      });
    }

    if (openReqSnap.empty && isFreshWorkspace) {
      openTourRequests.forEach((r) => {
        batch.set(doc(db, 'openTourRequests', r.id), {
          id: cleanStr(r.id, 64),
          userId: adminUid,
          travelerAlias: cleanStr(r.travelerAlias, 120),
          district: cleanStr(r.district, 120),
          destinationName: cleanStr(r.destinationName, 160),
          preferredDate: cleanStr(r.preferredDate, 20),
          durationDays: Math.min(30, Math.max(1, Number(r.durationDays) || 1)),
          groupSize: Math.min(50, Math.max(1, Number(r.groupSize) || 1)),
          budgetDailyBdt: Math.min(200000, Math.max(500, Number(r.budgetDailyBdt) || 1500)),
          packagePreference: r.packagePreference,
          meetupPoint: cleanStr(r.meetupPoint, 160),
          notes: cleanStr(r.notes, 600),
          status: r.status,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        writeCount++;
      });
    }

    if (quotesSnap.empty && isFreshWorkspace) {
      tripQuotes.forEach((q) => {
        batch.set(doc(db, 'tripQuotes', q.id), {
          id: cleanStr(q.id, 64),
          userId: adminUid,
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
          status: q.status,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        writeCount++;
      });
    }

    if (writeCount > 0) {
      await batch.commit();
    }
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
      const items = snap.docs
        .map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            ...(data as unknown as TripQuoteRequest),
            createdAt: formatCreatedAtLabel(data.createdAt),
            _sortTs: timestampMillis(data.createdAt),
          };
        })
        .sort((a, b) => b._sortTs - a._sortTs)
        .map(({ _sortTs: _ignored, ...rest }) => rest as TripQuoteRequest);
      onData(items);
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
      const items = snap.docs
        .map((d) => {
          const raw = d.data() as WeatherAlert & { createdAt?: unknown };
          return {
            row: raw as WeatherAlert,
            ts: timestampMillis(raw.createdAt),
          };
        })
        .sort((a, b) => b.ts - a.ts)
        .map((entry) => entry.row);
      onData(items);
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
      const items = snap.docs
        .map((d) => {
          const raw = d.data() as CommunityPost & { createdAt?: unknown };
          return { row: raw as CommunityPost, ts: timestampMillis(raw.createdAt) };
        })
        .sort((a, b) => b.ts - a.ts)
        .map((e) => e.row);
      onData(items);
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

export function subscribeDestinationConditions(
  onData: (rows: DestinationConditionDoc[]) => void
): () => void {
  return onSnapshot(
    query(
      collection(db, 'destinationConditions'),
      where('crowdMeter', 'in', ['Low', 'Moderate', 'Peak Season'])
    ),
    (snap) => {
      onData(snap.docs.map((d) => d.data() as DestinationConditionDoc));
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'destinationConditions')
  );
}

export function subscribeAuditLogs(onData: (rows: AdminAuditEntry[]) => void): () => void {
  return onSnapshot(
    collection(db, 'auditLogs'),
    (snap) => {
      const items = snap.docs
        .map((d) => {
          const raw = d.data() as AdminAuditEntry & { createdAt?: unknown };
          return {
            row: {
              id: raw.id,
              actor: raw.actor,
              action: raw.action,
              target: raw.target,
              timestamp: raw.timestamp,
            } as AdminAuditEntry,
            ts: timestampMillis(raw.createdAt),
          };
        })
        .sort((a, b) => (b.ts !== a.ts ? b.ts - a.ts : b.row.id.localeCompare(a.row.id)))
        .slice(0, 40)
        .map((e) => e.row);
      onData(items);
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'auditLogs')
  );
}

export function subscribeOpenTourRequests(
  uid: string | null,
  isAdmin: boolean,
  onData: (rows: OpenTravelerRequest[]) => void
): () => void {
  if (isAdmin) {
    return onSnapshot(
      query(collection(db, 'openTourRequests'), limit(40)),
      (snap) => {
        onData(snap.docs.map((d) => d.data() as OpenTravelerRequest));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'openTourRequests(admin)')
    );
  }

  let openList: OpenTravelerRequest[] = [];
  let ownList: OpenTravelerRequest[] = [];
  const mergeAndEmit = () => {
    const map = new Map<string, OpenTravelerRequest>();
    for (const r of openList) map.set(r.id, r);
    for (const r of ownList) map.set(r.id, r);
    onData(Array.from(map.values()));
  };

  const unsubOpen = onSnapshot(
    query(collection(db, 'openTourRequests'), where('status', '==', 'Open'), limit(30)),
    (snap) => {
      openList = snap.docs.map((d) => d.data() as OpenTravelerRequest);
      mergeAndEmit();
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'openTourRequests(Open)')
  );

  let unsubOwn = () => {};
  if (uid) {
    unsubOwn = onSnapshot(
      query(collection(db, 'openTourRequests'), where('userId', '==', uid), limit(20)),
      (snap) => {
        ownList = snap.docs.map((d) => d.data() as OpenTravelerRequest);
        mergeAndEmit();
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'openTourRequests(owner)')
    );
  }

  return () => {
    unsubOpen();
    unsubOwn();
  };
}
