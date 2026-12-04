import { useEffect, useState } from 'react';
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
  CheckCircle2,
  Database,
  LogOut,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { auth, BOOTSTRAPPED_ADMIN_EMAIL, googleProvider } from '../firebase';
import {
  AccountRole,
  BackendSessionInfo,
  HomeDivision,
  saveUserAccountProfile,
  UserAccountProfile,
} from '../services/firestoreSync';

interface AuthAccountModalProps {
  open: boolean;
  onClose: () => void;
  firebaseUser: User | null;
  profile: UserAccountProfile | null;
  backendSession: BackendSessionInfo | null;
  onProfileSaved: (profile: UserAccountProfile) => void;
  onRegisterAsGuide?: (data: {
    name: string;
    district: string;
    specialty: string;
    phone: string;
    dailyRateBdt: number;
    nidNumber: string;
  }) => Promise<void>;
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

export function AuthAccountModal({
  open,
  onClose,
  firebaseUser,
  profile,
  backendSession,
  onProfileSaved,
  onRegisterAsGuide,
}: AuthAccountModalProps) {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);
  const [showEmailConsoleTip, setShowEmailConsoleTip] = useState(false);
  const [unauthorizedDomainHost, setUnauthorizedDomainHost] = useState<string | null>(null);

  // Login / Registration Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('+880 17');
  const [role, setRole] = useState<AccountRole>('traveler');
  const [homeDivision, setHomeDivision] = useState<HomeDivision>('Dhaka');
  const [nidNumber, setNidNumber] = useState('');
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [mfsMethod, setMfsMethod] = useState<'bKash' | 'Nagad' | 'Rocket'>('bKash');
  const [mfsNumber, setMfsNumber] = useState('');

  // Quick Guide Onboarding fields (when role === 'guide' & not yet listed)
  const [guideDistrict, setGuideDistrict] = useState('Bandarban (Thanchi & Keokradong)');
  const [guideSpecialty, setGuideSpecialty] = useState('');
  const [guideDailyRate, setGuideDailyRate] = useState('1500');

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setPhone(profile.phone || '+880 17');
      setRole(profile.role);
      setHomeDivision(profile.homeDivision);
      setNidNumber(profile.nidNumber || '');
      setEmergencyName(profile.emergencyContactName || '');
      setEmergencyPhone(profile.emergencyContactPhone || '');
      if (
        profile.preferredMfsMethod === 'bKash' ||
        profile.preferredMfsMethod === 'Nagad' ||
        profile.preferredMfsMethod === 'Rocket'
      ) {
        setMfsMethod(profile.preferredMfsMethod);
      }
      setMfsNumber(profile.preferredMfsNumber || '');
    } else if (firebaseUser) {
      setDisplayName(firebaseUser.displayName || '');
      setEmail(firebaseUser.email || '');
    }
  }, [profile, firebaseUser]);

  if (!open) return null;

  const isBootstrappedAdmin =
    Boolean(firebaseUser?.emailVerified) &&
    firebaseUser?.email === BOOTSTRAPPED_ADMIN_EMAIL;

  const mapAuthError = (err: unknown): string => {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('auth/unauthorized-domain')) {
      const host = typeof window !== 'undefined' ? window.location.hostname : 'your domain';
      setUnauthorizedDomainHost(host);
      return `This domain (${host}) is not authorized for Google Sign-In in Firebase.`;
    }
    if (msg.includes('auth/operation-not-allowed')) {
      setShowEmailConsoleTip(true);
      return 'Email/Password sign-in is not yet enabled in Firebase Console. Enable it in Authentication -> Sign-in method, or use Google Sign-In below.';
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

  const handleGoogleSignIn = async () => {
    setBusy(true);
    setErrorMsg(null);
    setNoticeMsg(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const u = cred.user;
      if (!profile) {
        const draftProfile: UserAccountProfile = {
          uid: u.uid,
          displayName: u.displayName || displayName.trim() || 'BrhomonBD Member',
          role,
          homeDivision,
          verifiedBadge: false,
          email: u.email || '',
          phone: phone.trim() || '+880 1700-000000',
          nidNumber: nidNumber.trim() || undefined,
          emergencyContactName: emergencyName.trim() || undefined,
          emergencyContactPhone: emergencyPhone.trim() || undefined,
          preferredMfsMethod: mfsMethod,
          preferredMfsNumber: mfsNumber.trim() || undefined,
        };
        await saveUserAccountProfile(draftProfile);
        onProfileSaved(draftProfile);
      }
      setNoticeMsg('Signed in with Google and connected to Firestore.');
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    setNoticeMsg(null);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      if (!cred.user.emailVerified) {
        setNoticeMsg(
          'Signed in. Please check your inbox and verify your email address before writing to Firestore.'
        );
      } else {
        setNoticeMsg('Authenticated and connected to BrhomonBD database.');
      }
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleEmailRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim() || !email.trim() || password.length < 6) {
      setErrorMsg('Please enter your name, email, and a password of at least 6 characters.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    setNoticeMsg(null);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(cred.user, { displayName: displayName.trim() });
      await sendEmailVerification(cred.user);
      try {
        await fetch('/api/auth/send-confirmation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.trim(), name: displayName.trim() }),
        });
      } catch (mailErr) {
        console.error('Confirmation email dispatch notice failed:', mailErr);
      }
      setNoticeMsg(
        `Account created and confirmation email dispatched to ${email.trim()}! Once you verify your email, click "Refresh Verification" below to save your profile into Firestore.`
      );
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProfileToDb = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    if (!firebaseUser.emailVerified) {
      setErrorMsg('Please verify your email address first before saving profile records.');
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    setNoticeMsg(null);
    try {
      const updated: UserAccountProfile = {
        uid: firebaseUser.uid,
        displayName: displayName.trim() || firebaseUser.displayName || 'BrhomonBD Member',
        role,
        homeDivision,
        guideId: profile?.guideId,
        verifiedBadge: profile?.verifiedBadge ?? false,
        email: firebaseUser.email || email.trim(),
        phone: phone.trim() || '+880 1700-000000',
        nidNumber: nidNumber.trim() || undefined,
        emergencyContactName: emergencyName.trim() || undefined,
        emergencyContactPhone: emergencyPhone.trim() || undefined,
        preferredMfsMethod: mfsMethod,
        preferredMfsNumber: mfsNumber.trim() || undefined,
      };
      await saveUserAccountProfile(updated);
      onProfileSaved(updated);
      setNoticeMsg('Login credentials & profile saved directly to Cloud Firestore.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setBusy(false);
    }
  };

  const handleGuideApply = async () => {
    if (!firebaseUser || !onRegisterAsGuide || !guideSpecialty.trim()) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      await onRegisterAsGuide({
        name: displayName.trim() || firebaseUser.displayName || 'Local Guide',
        district: guideDistrict,
        specialty: guideSpecialty.trim(),
        phone: phone.trim() || '+880 1700-000000',
        dailyRateBdt: Math.max(800, Number(guideDailyRate) || 1500),
        nidNumber: nidNumber.trim() || 'NID-PENDING-CHECK',
      });
      setNoticeMsg('Tour guide profile submitted to Admin KYC Approval Pipeline in Firestore.');
      setGuideSpecialty('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to register guide.');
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
      if (auth.currentUser?.emailVerified) {
        const updated: UserAccountProfile = {
          uid: auth.currentUser.uid,
          displayName: displayName.trim() || auth.currentUser.displayName || 'BrhomonBD Member',
          role,
          homeDivision,
          verifiedBadge: false,
          email: auth.currentUser.email || email.trim(),
          phone: phone.trim() || '+880 1700-000000',
          nidNumber: nidNumber.trim() || undefined,
          emergencyContactName: emergencyName.trim() || undefined,
          emergencyContactPhone: emergencyPhone.trim() || undefined,
          preferredMfsMethod: mfsMethod,
          preferredMfsNumber: mfsNumber.trim() || undefined,
        };
        await saveUserAccountProfile(updated);
        onProfileSaved(updated);
        setNoticeMsg('Email verified and user record written to Firestore.');
      } else {
        setErrorMsg('Email is still unverified. Check your inbox and spam folder.');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not refresh status.');
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    try {
      await signOut(auth);
      setNoticeMsg('Signed out cleanly.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="BrhomonBD Account & Database Login"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-200">
          <div>
            <p className="text-xs font-medium text-emerald-800 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5" aria-hidden="true" />
              <span>BrhomonBD Cloud Database &amp; Auth</span>
            </p>
            <h2 className="font-display text-xl font-semibold text-slate-900 mt-0.5">
              {firebaseUser ? 'Account Profile & Backend Session' : 'Sign In or Register Account'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg border border-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 space-y-1.5">
            <p className="font-medium">{errorMsg}</p>
            {unauthorizedDomainHost && (
              <div className="pt-2 border-t border-red-200/60 text-[11px] text-red-900 space-y-1">
                <p>
                  To allow Google Sign-In from <strong>{unauthorizedDomainHost}</strong>, add it to your Firebase Authorized Domains:
                </p>
                <a
                  href="https://console.firebase.google.com/project/apt-transit-dr8gb/authentication/settings"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block underline font-semibold text-red-950 hover:text-red-700"
                >
                  Open Firebase Console &rarr; Authentication &rarr; Settings &rarr; Authorized Domains
                </a>
              </div>
            )}
            {showEmailConsoleTip && (
              <p className="text-[11px] text-red-700">
                Firebase Console path:{' '}
                <a
                  href="https://console.firebase.google.com/project/apt-transit-dr8gb/authentication/providers"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-semibold"
                >
                  Enable Email/Password Provider
                </a>
                .
              </p>
            )}
          </div>
        )}

        {noticeMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-700 rounded-xl text-xs text-emerald-950 font-medium flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
            <span>{noticeMsg}</span>
          </div>
        )}

        {!firebaseUser ? (
          <div className="space-y-5">
            {/* One-Click Google Login */}
            <button
              type="button"
              disabled={busy}
              onClick={handleGoogleSignIn}
              className="w-full py-2.5 px-4 bg-emerald-800 hover:bg-emerald-900 disabled:bg-slate-400 text-white text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>{busy ? 'Connecting...' : 'Continue with Verified Google Account'}</span>
            </button>

            <div className="flex items-center gap-3 text-[11px] text-slate-400">
              <div className="h-px flex-1 bg-slate-200" />
              <span>OR USE EMAIL CREDENTIALS</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            {/* Sign In / Create Account Switcher */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                  authMode === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('register')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                  authMode === 'register' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Create Account &amp; Profile
              </button>
            </div>

            {authMode === 'login' ? (
              <form onSubmit={handleEmailLogin} className="space-y-3 text-xs">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="traveler@example.com"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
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
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-2.5 text-xs font-medium text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg cursor-pointer"
                >
                  Sign In with Email &amp; Password
                </button>
              </form>
            ) : (
              <form onSubmit={handleEmailRegister} className="space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="e.g. Nusrat Jahan"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Mobile Phone</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono-tabular"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Account Role</label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as AccountRole)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                    >
                      <option value="traveler">Traveler</option>
                      <option value="guide">Tour Guide Partner</option>
                      <option value="admin">Admin Operator</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Home Division</label>
                    <select
                      value={homeDivision}
                      onChange={(e) => setHomeDivision(e.target.value as HomeDivision)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                    >
                      {DIVISIONS.map((div) => (
                        <option key={div} value={div}>
                          {div}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="traveler@example.com"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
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
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-2.5 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg cursor-pointer"
                >
                  Create Login Account &amp; Save Info
                </button>
              </form>
            )}
          </div>
        ) : (
          <div className="space-y-5 text-xs">
            {/* Authenticated Session Summary */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-slate-900 truncate">
                    {firebaseUser.email}
                  </p>
                  <p className="font-mono-tabular text-[11px] text-slate-500 mt-0.5 truncate">
                    UID: {firebaseUser.uid}
                  </p>
                </div>
                <span
                  className={`font-semibold shrink-0 ${
                    isBootstrappedAdmin
                      ? 'text-emerald-900'
                      : firebaseUser.emailVerified
                      ? 'text-emerald-800'
                      : 'text-amber-800'
                  }`}
                >
                  {isBootstrappedAdmin
                    ? 'Platform Admin'
                    : firebaseUser.emailVerified
                    ? 'Verified Session'
                    : 'Verify Email'}
                </span>
              </div>

              {backendSession && (
                <p className="text-[11px] text-slate-600 pt-1.5 border-t border-slate-200">
                  Backend Token Verified ({backendSession.role}) · {backendSession.verifiedAt.slice(0, 19).replace('T', ' ')} UTC
                </p>
              )}

              {!firebaseUser.emailVerified && (
                <div className="pt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void sendEmailVerification(firebaseUser)}
                    className="px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-medium cursor-pointer"
                  >
                    Resend Verification Email
                  </button>
                  <button
                    type="button"
                    onClick={handleRefreshVerification}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-800 text-white rounded-lg font-medium cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Refresh Verification</span>
                  </button>
                </div>
              )}
            </div>

            {/* Database Profile Editor */}
            <form onSubmit={handleSaveProfileToDb} className="space-y-3">
              <p className="font-semibold text-slate-900 text-sm">
                Stored Database Profile &amp; Private PII
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono-tabular"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as AccountRole)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                  >
                    <option value="traveler">Traveler</option>
                    <option value="guide">Tour Guide</option>
                    <option value="admin">Admin Operator</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Home Division</label>
                  <select
                    value={homeDivision}
                    onChange={(e) => setHomeDivision(e.target.value as HomeDivision)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                  >
                    {DIVISIONS.map((div) => (
                      <option key={div} value={div}>
                        {div}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">NID / Passport</label>
                  <input
                    type="text"
                    value={nidNumber}
                    onChange={(e) => setNidNumber(e.target.value)}
                    placeholder="Private PII"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono-tabular"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Emergency Contact Name
                  </label>
                  <input
                    type="text"
                    value={emergencyName}
                    onChange={(e) => setEmergencyName(e.target.value)}
                    placeholder="Family / friend contact"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Emergency Contact Phone
                  </label>
                  <input
                    type="tel"
                    value={emergencyPhone}
                    onChange={(e) => setEmergencyPhone(e.target.value)}
                    placeholder="+880 1XXX-XXXXXX"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono-tabular"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Preferred MFS</label>
                  <select
                    value={mfsMethod}
                    onChange={(e) => setMfsMethod(e.target.value as 'bKash' | 'Nagad' | 'Rocket')}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                  >
                    <option value="bKash">bKash</option>
                    <option value="Nagad">Nagad</option>
                    <option value="Rocket">Rocket</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Wallet Number</label>
                  <input
                    type="text"
                    value={mfsNumber}
                    onChange={(e) => setMfsNumber(e.target.value)}
                    placeholder="017XX-XXXXXX"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono-tabular"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg cursor-pointer"
              >
                {busy ? 'Saving...' : 'Save Account Profile to Firestore'}
              </button>
            </form>

            {/* Optional Tour Guide Marketplace Onboarding */}
            {role === 'guide' && onRegisterAsGuide && !profile?.guideId && (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-emerald-800" />
                  <span>Submit Tour Guide Application (KYC Queue)</span>
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={guideDistrict}
                    onChange={(e) => setGuideDistrict(e.target.value)}
                    placeholder="Operating District"
                    className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                  />
                  <input
                    type="number"
                    min={800}
                    value={guideDailyRate}
                    onChange={(e) => setGuideDailyRate(e.target.value)}
                    placeholder="Daily Rate BDT"
                    className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono-tabular"
                  />
                </div>
                <input
                  type="text"
                  value={guideSpecialty}
                  onChange={(e) => setGuideSpecialty(e.target.value)}
                  placeholder="Specialty (e.g. Remakri boat navigation & Keokradong trekking)"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                />
                <button
                  type="button"
                  disabled={busy || !guideSpecialty.trim()}
                  onClick={handleGuideApply}
                  className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 rounded-lg cursor-pointer"
                >
                  Register Guide in Database
                </button>
              </div>
            )}

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
