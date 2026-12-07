import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  HandCoins,
  KeyRound,
  Lock,
  MailCheck,
  MapPin,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { auth, BOOTSTRAPPED_ADMIN_EMAIL, googleProvider } from '../firebase';
import {
  createUserWithEmailAndPassword,
  reload,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  HomeDivision,
  saveUserAccountProfile,
  UserAccountProfile,
} from '../services/firestoreSync';
import { DashboardRole } from './Header';

export interface PendingGuideApplication {
  name: string;
  district: string;
  specialty: string;
  phone: string;
  dailyRateBdt: number;
  nidNumber: string;
  preferredMfsMethod?: 'bKash' | 'Nagad' | 'Rocket';
  preferredMfsNumber?: string;
}

interface PortalAuthViewProps {
  selectedPortal: DashboardRole;
  onSwitchPortal: (portal: DashboardRole) => void;
  firebaseUser: User | null;
  profile: UserAccountProfile | null;
  openLeadsCount: number;
  variant?: 'page' | 'modal';
  onBackToExplorer?: () => void;
  onProfileSaved: (profile: UserAccountProfile) => void;
  onRegisterAsGuide?: (data: PendingGuideApplication) => Promise<void>;
  onAuthComplete?: () => void;
}

const DIVISIONS: HomeDivision[] = [
  'Dhaka',
  'Chattogram',
  'Sylhet',
  'Khulna',
  'Barishal',
  'Rajshahi',
  'Rangpur',
  'Mymensingh',
];

const GUIDE_DISTRICTS = [
  'Bandarban (Thanchi & Keokradong)',
  'Sajek Valley & Rangamati',
  'Tanguar Haor & Sunamganj',
  'Sundarbans (Khulna & Mongla)',
  "Cox's Bazar & Saint Martin's",
  'Sylhet & Sreemangal',
];

const PENDING_SIGNUP_STORAGE_KEY = 'brhomonbd_pending_portal_signup_v1';

export function PortalAuthView({
  selectedPortal,
  onSwitchPortal,
  firebaseUser,
  profile,
  openLeadsCount,
  variant = 'page',
  onBackToExplorer,
  onProfileSaved,
  onRegisterAsGuide,
  onAuthComplete,
}: PortalAuthViewProps) {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);
  const [showEmailConsoleTip, setShowEmailConsoleTip] = useState(false);
  const [unauthorizedDomainHost, setUnauthorizedDomainHost] = useState<string | null>(null);

  // Shared credentials
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('+880 17');

  // Traveler-specific registration fields
  const [homeDivision, setHomeDivision] = useState<HomeDivision>('Dhaka');
  const [emergencyPhone, setEmergencyPhone] = useState('');

  // Tour Guide-specific registration fields
  const [guideDistrict, setGuideDistrict] = useState(GUIDE_DISTRICTS[0]);
  const [guideNid, setGuideNid] = useState('');
  const [guideDailyRate, setGuideDailyRate] = useState('1800');
  const [guideSpecialty, setGuideSpecialty] = useState('');
  const [guideMfsMethod, setGuideMfsMethod] = useState<'bKash' | 'Nagad' | 'Rocket'>('bKash');
  const [guideMfsNumber, setGuideMfsNumber] = useState('');

  const handleSelectPortalTab = (next: DashboardRole) => {
    setErrorMsg(null);
    setNoticeMsg(null);
    if (next === 'admin') {
      setAuthMode('login');
    }
    onSwitchPortal(next);
  };

  const mapAuthError = (err: unknown): string => {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('auth/unauthorized-domain')) {
      const host = typeof window !== 'undefined' ? window.location.hostname : 'your domain';
      setUnauthorizedDomainHost(host);
      return `This domain (${host}) is not authorized for Google Sign-In in Firebase.`;
    }
    if (msg.includes('auth/operation-not-allowed')) {
      setShowEmailConsoleTip(true);
      return 'Email/Password sign-in is not yet enabled in Firebase Console. Enable it in Authentication -> Sign-in method, or use Google Sign-In above.';
    }
    if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password')) {
      return 'Invalid email or password. Please verify your credentials.';
    }
    if (msg.includes('auth/email-already-in-use')) {
      return 'An account with this email already exists. Switch to Sign In instead.';
    }
    if (msg.includes('auth/weak-password')) {
      return 'Password must be at least 6 characters long.';
    }
    if (msg.includes('auth/popup-closed-by-user')) {
      return 'Sign-in popup was closed before completing authentication.';
    }
    return msg;
  };

  const handleGooglePortalSignIn = async () => {
    setBusy(true);
    setErrorMsg(null);
    setNoticeMsg(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const u = cred.user;

      if (selectedPortal === 'admin') {
        if (u.email !== BOOTSTRAPPED_ADMIN_EMAIL) {
          setNoticeMsg(
            'Google account verified. Checking administrator clearance for this account...'
          );
        } else {
          setNoticeMsg('Administrator credentials verified.');
        }
        onAuthComplete?.();
        return;
      }

      if (!profile) {
        const assignedRole = selectedPortal === 'guide' ? 'guide' : 'traveler';
        const draftProfile: UserAccountProfile = {
          uid: u.uid,
          displayName: u.displayName || displayName.trim() || 'BhromonBangladesh Member',
          role: assignedRole,
          homeDivision,
          verifiedBadge: false,
          email: u.email || '',
          phone: phone.trim() || '+880 1700-000000',
          nidNumber: selectedPortal === 'guide' ? guideNid.trim() || undefined : undefined,
          emergencyContactPhone:
            selectedPortal === 'traveler' ? emergencyPhone.trim() || undefined : undefined,
          preferredMfsMethod: guideMfsMethod,
          preferredMfsNumber:
            selectedPortal === 'guide' ? guideMfsNumber.trim() || undefined : undefined,
        };
        await saveUserAccountProfile(draftProfile);
        onProfileSaved(draftProfile);

        if (selectedPortal === 'guide' && onRegisterAsGuide && guideSpecialty.trim()) {
          await onRegisterAsGuide({
            name: draftProfile.displayName,
            district: guideDistrict,
            specialty: guideSpecialty.trim(),
            phone: draftProfile.phone,
            dailyRateBdt: Math.max(800, Number(guideDailyRate) || 1800),
            nidNumber: guideNid.trim() || 'NID-PENDING-CHECK',
            preferredMfsMethod: guideMfsMethod,
            preferredMfsNumber: guideMfsNumber.trim() || undefined,
          });
        }
      }

      setNoticeMsg(
        selectedPortal === 'guide'
          ? 'Signed in to Tour Guide Partner Portal.'
          : 'Signed in to Traveler Portal.'
      );
      onAuthComplete?.();
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    setNoticeMsg(null);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      if (!cred.user.emailVerified) {
        setNoticeMsg(
          'Signed in. Please verify your email inbox, then click Refresh Verification below.'
        );
      } else {
        setNoticeMsg('Authenticated cleanly.');
        onAuthComplete?.();
      }
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handlePortalRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedPortal === 'admin') return;

    if (!displayName.trim() || !email.trim() || password.length < 6) {
      setErrorMsg('Please enter your full name, valid email, and at least 6 characters password.');
      return;
    }

    if (selectedPortal === 'guide' && (!guideNid.trim() || !guideSpecialty.trim())) {
      setErrorMsg('Tour Guide applicants must provide their NID number and trail specialty.');
      return;
    }

    setBusy(true);
    setErrorMsg(null);
    setNoticeMsg(null);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(cred.user, { displayName: displayName.trim() });
      await sendEmailVerification(cred.user);

      // Persist intended role & onboarding details across the verification step
      try {
        window.sessionStorage.setItem(
          PENDING_SIGNUP_STORAGE_KEY,
          JSON.stringify({
            uid: cred.user.uid,
            portal: selectedPortal,
            displayName: displayName.trim(),
            phone: phone.trim() || '+880 1700-000000',
            homeDivision,
            emergencyPhone: emergencyPhone.trim(),
            guideApplication:
              selectedPortal === 'guide'
                ? {
                    name: displayName.trim(),
                    district: guideDistrict,
                    specialty: guideSpecialty.trim(),
                    phone: phone.trim() || '+880 1700-000000',
                    dailyRateBdt: Math.max(800, Number(guideDailyRate) || 1800),
                    nidNumber: guideNid.trim(),
                    preferredMfsMethod: guideMfsMethod,
                    preferredMfsNumber: guideMfsNumber.trim() || undefined,
                  }
                : undefined,
          })
        );
      } catch {
        // Ignore restricted storage mode
      }

      try {
        await fetch('/api/auth/send-confirmation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.trim(), name: displayName.trim() }),
        });
      } catch {
        // Non-blocking mailer log
      }

      setNoticeMsg(
        `Verification link sent to ${email.trim()}. Confirm your email inbox, then click Refresh Verification below to enter your ${
          selectedPortal === 'guide' ? 'Tour Guide Partner' : 'Traveler'
        } portal.`
      );
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleRefreshVerification = async () => {
    if (!firebaseUser) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      await reload(firebaseUser);
      const refreshed = auth.currentUser;
      if (refreshed?.emailVerified) {
        let pendingData: {
          uid?: string;
          portal?: DashboardRole;
          displayName?: string;
          phone?: string;
          homeDivision?: HomeDivision;
          emergencyPhone?: string;
          guideApplication?: PendingGuideApplication;
        } | null = null;

        try {
          const raw = window.sessionStorage.getItem(PENDING_SIGNUP_STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed.uid === refreshed.uid) {
              pendingData = parsed;
            }
          }
        } catch {
          pendingData = null;
        }

        const resolvedPortal = pendingData?.portal || selectedPortal;
        if (resolvedPortal !== 'admin') {
          const assignedRole = resolvedPortal === 'guide' ? 'guide' : 'traveler';
          const newProfile: UserAccountProfile = {
            uid: refreshed.uid,
            displayName:
              pendingData?.displayName ||
              displayName.trim() ||
              refreshed.displayName ||
              'BhromonBangladesh Member',
            role: assignedRole,
            homeDivision: pendingData?.homeDivision || homeDivision,
            verifiedBadge: false,
            email: refreshed.email || email.trim(),
            phone: pendingData?.phone || phone.trim() || '+880 1700-000000',
            nidNumber: pendingData?.guideApplication?.nidNumber || guideNid.trim() || undefined,
            emergencyContactPhone:
              pendingData?.emergencyPhone || emergencyPhone.trim() || undefined,
            preferredMfsMethod:
              pendingData?.guideApplication?.preferredMfsMethod || guideMfsMethod,
            preferredMfsNumber:
              pendingData?.guideApplication?.preferredMfsNumber ||
              guideMfsNumber.trim() ||
              undefined,
          };
          await saveUserAccountProfile(newProfile);
          onProfileSaved(newProfile);

          if (resolvedPortal === 'guide' && onRegisterAsGuide) {
            const appPayload = pendingData?.guideApplication || {
              name: newProfile.displayName,
              district: guideDistrict,
              specialty: guideSpecialty.trim() || 'Regional Trekking & Checkpost Escort',
              phone: newProfile.phone,
              dailyRateBdt: Math.max(800, Number(guideDailyRate) || 1800),
              nidNumber: guideNid.trim() || 'NID-PENDING-CHECK',
              preferredMfsMethod: guideMfsMethod,
              preferredMfsNumber: guideMfsNumber.trim() || undefined,
            };
            await onRegisterAsGuide(appPayload);
          }

          try {
            window.sessionStorage.removeItem(PENDING_SIGNUP_STORAGE_KEY);
          } catch {
            // Ignore
          }
        }

        setNoticeMsg('Email verified and portal workspace unlocked.');
        onAuthComplete?.();
      } else {
        setErrorMsg('Email is not verified yet. Please check your inbox and click the link.');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Verification check failed.');
    } finally {
      setBusy(false);
    }
  };

  const renderFeedbackBanners = (darkMode = false) => (
    <>
      {errorMsg && (
        <div
          className={`p-3 rounded-xl text-xs space-y-1.5 border ${
            darkMode
              ? 'bg-red-950/60 border-red-800 text-red-200'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <p className="font-medium">{errorMsg}</p>
          {unauthorizedDomainHost && (
            <p className="text-[11px] opacity-90 pt-1 border-t border-red-400/20">
              Authorize <strong>{unauthorizedDomainHost}</strong> in{' '}
              <a
                href="https://console.firebase.google.com/project/apt-transit-dr8gb/authentication/settings"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold"
              >
                Firebase Authentication Settings
              </a>
              .
            </p>
          )}
          {showEmailConsoleTip && (
            <p className="text-[11px] opacity-90">
              Enable Email/Password sign-in in{' '}
              <a
                href="https://console.firebase.google.com/project/apt-transit-dr8gb/authentication/providers"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold"
              >
                Firebase Console Providers
              </a>
              .
            </p>
          )}
        </div>
      )}

      {noticeMsg && (
        <div
          className={`p-3 rounded-xl text-xs font-medium flex items-start gap-2 border ${
            darkMode
              ? 'bg-emerald-950/60 border-emerald-700 text-emerald-200'
              : 'bg-emerald-50 border-emerald-700/40 text-emerald-950'
          }`}
        >
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{noticeMsg}</span>
        </div>
      )}

      {firebaseUser && !firebaseUser.emailVerified && (
        <div
          className={`p-4 rounded-xl border text-xs space-y-3 ${
            darkMode
              ? 'bg-amber-950/50 border-amber-700 text-amber-100'
              : 'bg-amber-50 border-amber-300 text-amber-950'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <MailCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold">
                Verification Required for {firebaseUser.email}
              </p>
              <p className="opacity-85 mt-0.5">
                Confirm the email sent to your inbox, then refresh below to activate your portal.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void sendEmailVerification(firebaseUser)}
              className="px-3 py-1.5 bg-white text-slate-900 border border-slate-300 rounded-lg font-medium cursor-pointer"
            >
              Resend Email
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={handleRefreshVerification}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-medium cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Refresh Verification</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void signOut(auth)}
              className="px-3 py-1.5 text-red-600 bg-white border border-red-200 rounded-lg font-medium cursor-pointer"
            >
              Use Different Account
            </button>
          </div>
        </div>
      )}
    </>
  );

  const isDarkAdmin = selectedPortal === 'admin';

  return (
    <div
      className={
        variant === 'page'
          ? `flex-1 py-8 sm:py-12 px-4 sm:px-6 ${
              isDarkAdmin ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
            }`
          : ''
      }
    >
      <div className={variant === 'page' ? 'max-w-[1160px] mx-auto space-y-6' : 'space-y-5'}>


        {/* ============================================================ */}
        {/* PORTAL 1: TRAVELER PORTAL LOGIN (Pathao Customer Style)      */}
        {/* ============================================================ */}
        {selectedPortal === 'traveler' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm items-stretch">
            {/* Left Visual Story */}
            <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-[540px] bg-slate-950 text-white flex flex-col justify-between p-6 sm:p-8">
              <img
                src="/src/assets/images/hero_sajek_mist_1796364882378.jpg"
                alt="Sajek Valley mountain cottages above morning clouds"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover opacity-65"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/60 to-slate-950/30" />

              <div className="relative space-y-2">
                <p className="text-xs font-medium text-emerald-300">
                  Portal 01 · Traveler Experience
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-balance leading-tight">
                  Post trip requests, bid your daily budget &amp; book verified guides
                </h1>
              </div>

              <div className="relative space-y-3 pt-6 border-t border-white/15 text-xs text-slate-200">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <p>
                    Broadcast open trip leads or hire NID-cleared hill tract &amp; haor guides directly.
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <HandCoins className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <p>
                    Review itemized 4x4 Chander Gari &amp; boat quotes, send counter-wages, and lock fair rates.
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <p>
                    Server-stamped stay vouchers &amp; offline-ready BGB checkpost checklists.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Login / Registration Form */}
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-5">
              <div>
                <h2 className="font-display text-2xl font-semibold text-slate-900">
                  Traveler Sign In
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Access your trips inbox, guide wage counter-offers, and stamped digital vouchers.
                </p>
              </div>

              {renderFeedbackBanners(false)}

              <button
                type="button"
                disabled={busy}
                onClick={handleGooglePortalSignIn}
                className="w-full py-2.5 px-4 bg-emerald-800 hover:bg-emerald-900 disabled:bg-slate-400 text-white text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <UserCheck className="w-4 h-4" aria-hidden="true" />
                <span>{busy ? 'Connecting...' : 'Continue as Traveler with Google'}</span>
              </button>

              <div className="flex items-center gap-3 text-[11px] text-slate-400">
                <div className="h-px flex-1 bg-slate-200" />
                <span>OR USE TRAVELER EMAIL</span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                    authMode === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('register')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                    authMode === 'register'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  Create Traveler Account
                </button>
              </div>

              {authMode === 'login' ? (
                <form onSubmit={handleEmailSignIn} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Traveler Email
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="traveler@example.com"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Password</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full py-2.5 px-4 text-xs font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Sign In to Traveler Portal</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </form>
              ) : (
                <form onSubmit={handlePortalRegister} className="space-y-3 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">Full Name</label>
                      <input
                        type="text"
                        required
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="e.g. Farhana Rahman"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">
                        Mobile Number
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono-tabular"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">
                        Home Division
                      </label>
                      <select
                        value={homeDivision}
                        onChange={(e) => setHomeDivision(e.target.value as HomeDivision)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                      >
                        {DIVISIONS.map((div) => (
                          <option key={div} value={div}>
                            {div}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">
                        Emergency Family Contact
                      </label>
                      <input
                        type="tel"
                        value={emergencyPhone}
                        onChange={(e) => setEmergencyPhone(e.target.value)}
                        placeholder="+880 18XX-XXXXXX (optional)"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono-tabular"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="traveler@example.com"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">Password</label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min 6 chars"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full py-2.5 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-xl cursor-pointer"
                  >
                    {busy ? 'Creating Account...' : 'Create Traveler Account & Verify Email'}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* PORTAL 2: TOUR GUIDE PARTNER LOGIN (Pathao Rider Style)      */}
        {/* ============================================================ */}
        {selectedPortal === 'guide' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm items-stretch">
            {/* Left Partner Briefing Panel */}
            <div className="lg:col-span-5 bg-slate-900 text-white p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight leading-tight">
                  Work as a verified guide across Bangladesh
                </h1>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Receive traveler requests, propose your daily rate, and withdraw earnings to
                  bKash or Nagad.
                </p>
              </div>

              <div className="pt-5 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span>Open trip leads</span>
                <span className="font-mono-tabular font-semibold text-emerald-400">
                  {openLeadsCount} Live
                </span>
              </div>
            </div>

            {/* Right Partner Login & Application Form */}
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-5">
              <div>
                <h2 className="font-display text-2xl font-semibold text-slate-900">
                  Tour Guide Partner Login
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Sign in to manage trip leads, counter-offers, checkpost manifests, and payouts.
                </p>
              </div>

              {renderFeedbackBanners(false)}

              <button
                type="button"
                disabled={busy}
                onClick={handleGooglePortalSignIn}
                className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                <span>{busy ? 'Connecting...' : 'Continue as Guide Partner with Google'}</span>
              </button>

              <div className="flex items-center gap-3 text-[11px] text-slate-400">
                <div className="h-px flex-1 bg-slate-200" />
                <span>OR USE PARTNER CREDENTIALS</span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                    authMode === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  Partner Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('register')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                    authMode === 'register'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  Apply as New Tour Guide
                </button>
              </div>

              {authMode === 'login' ? (
                <form onSubmit={handleEmailSignIn} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Guide Partner Email
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="guide@bhromonbangladesh.com"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Password</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Sign In to Guide Workspace</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </form>
              ) : (
                <form onSubmit={handlePortalRegister} className="space-y-3 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">
                        Guide Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="e.g. Kyaw Shwe Marma"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">
                        Field Phone Number
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono-tabular"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block font-medium text-slate-700 mb-1">
                        Operating District / Region
                      </label>
                      <select
                        value={guideDistrict}
                        onChange={(e) => setGuideDistrict(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                      >
                        {GUIDE_DISTRICTS.map((dist) => (
                          <option key={dist} value={dist}>
                            {dist}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">
                        Base Wage (BDT/Day)
                      </label>
                      <input
                        type="number"
                        min={800}
                        max={25000}
                        required
                        value={guideDailyRate}
                        onChange={(e) => setGuideDailyRate(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono-tabular"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">
                        NID Number (KYC Required)
                      </label>
                      <input
                        type="text"
                        required
                        value={guideNid}
                        onChange={(e) => setGuideNid(e.target.value)}
                        placeholder="10 or 17-digit Bangladesh NID"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono-tabular"
                      />
                    </div>
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">
                        Payout Wallet (bKash / Nagad)
                      </label>
                      <div className="flex gap-1.5">
                        <select
                          value={guideMfsMethod}
                          onChange={(e) =>
                            setGuideMfsMethod(e.target.value as 'bKash' | 'Nagad' | 'Rocket')
                          }
                          className="px-2 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                        >
                          <option value="bKash">bKash</option>
                          <option value="Nagad">Nagad</option>
                          <option value="Rocket">Rocket</option>
                        </select>
                        <input
                          type="tel"
                          value={guideMfsNumber}
                          onChange={(e) => setGuideMfsNumber(e.target.value)}
                          placeholder="017XX-XXXXXX"
                          className="flex-1 min-w-0 px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono-tabular"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Primary Route &amp; Logistics Specialty
                    </label>
                    <input
                      type="text"
                      required
                      value={guideSpecialty}
                      onChange={(e) => setGuideSpecialty(e.target.value)}
                      placeholder="e.g. Remakri boat navigation, Chander Gari & Keokradong trekking"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">
                        Partner Email
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="guide@example.com"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">Password</label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min 6 chars"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full py-2.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl cursor-pointer"
                  >
                    {busy ? 'Submitting KYC Application...' : 'Submit Guide Application & Verify Email'}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* PORTAL 3: ADMIN OPERATIONS LOGIN (Command Security Style)    */}
        {/* ============================================================ */}
        {selectedPortal === 'admin' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl items-stretch text-slate-100">
            {/* Left Security Authority Briefing */}
            <div className="lg:col-span-5 bg-slate-950 p-6 sm:p-8 flex flex-col justify-between space-y-6 border-b lg:border-b-0 lg:border-r border-slate-800">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-medium text-purple-300">
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Portal 03 · Restricted Operations Console</span>
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white text-balance leading-tight">
                  BhromonBangladesh National Control &amp; Safety Governance
                </h1>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Centralized command workspace overseeing Traveler requests, Tour Guide KYC
                  clearances, MFS escrow audits, and urgent disaster or BGB checkpost advisories.
                </p>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-800 text-xs text-slate-300">
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                  <p className="font-semibold text-white">KYC &amp; Compliance Pipeline</p>
                  <p className="text-[11px] text-slate-400">
                    Approve Guide NIDs, Tourist Police clearance IDs, and eco-stay safety audits.
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                  <p className="font-semibold text-white">Live Emergency Broadcaster</p>
                  <p className="text-[11px] text-slate-400">
                    Pin urgent cyclone, landslide, or convoy alerts across all Traveler and Guide portals.
                  </p>
                </div>
              </div>


            </div>

            {/* Right Restricted Sign-In Panel (No Public Registration) */}
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-5 bg-slate-900">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-white">
                    Administrator Sign In
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Self-registration is disabled for operational security. Sign in with an
                    authorized administrator account only.
                  </p>
                </div>
                <KeyRound className="w-5 h-5 text-purple-400 shrink-0 mt-1" aria-hidden="true" />
              </div>

              {renderFeedbackBanners(true)}

              <button
                type="button"
                disabled={busy}
                onClick={handleGooglePortalSignIn}
                className="w-full py-2.5 px-4 bg-purple-700 hover:bg-purple-600 disabled:bg-slate-700 text-white text-xs font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                <span>{busy ? 'Verifying Clearance...' : 'Verify Administrator with Google'}</span>
              </button>

              <div className="flex items-center gap-3 text-[11px] text-slate-500">
                <div className="h-px flex-1 bg-slate-800" />
                <span>OR OPERATOR CREDENTIALS</span>
                <div className="h-px flex-1 bg-slate-800" />
              </div>

              <form onSubmit={handleEmailSignIn} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-medium text-slate-300 mb-1">
                    Administrator Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@bhromonbangladesh.com"
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white placeholder:text-slate-600"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-300 mb-1">
                    Operator Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter operator password"
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white placeholder:text-slate-600"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Authenticate to Admin Operations Console</span>
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
