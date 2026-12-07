import { useEffect, useState } from 'react';
import { signOut, User } from 'firebase/auth';
import {
  CheckCircle2,
  Database,
  Lock,
  LogOut,
  UserCheck,
  X,
} from 'lucide-react';
import { auth, BOOTSTRAPPED_ADMIN_EMAIL } from '../firebase';
import {
  BackendSessionInfo,
  HomeDivision,
  saveUserAccountProfile,
  UserAccountProfile,
} from '../services/firestoreSync';
import { DashboardRole } from './Header';
import { PendingGuideApplication, PortalAuthView } from './PortalAuthView';

interface AuthAccountModalProps {
  open: boolean;
  initialPortal?: DashboardRole;
  openLeadsCount?: number;
  onClose: () => void;
  firebaseUser: User | null;
  profile: UserAccountProfile | null;
  backendSession: BackendSessionInfo | null;
  onProfileSaved: (profile: UserAccountProfile) => void;
  onRegisterAsGuide?: (data: PendingGuideApplication) => Promise<void>;
  onPortalSwitched?: (portal: DashboardRole) => void;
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
  initialPortal = 'traveler',
  openLeadsCount = 0,
  onClose,
  firebaseUser,
  profile,
  backendSession,
  onProfileSaved,
  onRegisterAsGuide,
  onPortalSwitched,
}: AuthAccountModalProps) {
  const [selectedPortal, setSelectedPortal] = useState<DashboardRole>(initialPortal);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);

  // Authenticated Profile Fields
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('+880 17');
  const [homeDivision, setHomeDivision] = useState<HomeDivision>('Dhaka');
  const [nidNumber, setNidNumber] = useState('');
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [mfsMethod, setMfsMethod] = useState<'bKash' | 'Nagad' | 'Rocket'>('bKash');
  const [mfsNumber, setMfsNumber] = useState('');

  // Quick Guide Listing Onboarding (strictly when locked role is 'guide' & guideId missing)
  const [guideDistrict, setGuideDistrict] = useState('Bandarban (Thanchi & Keokradong)');
  const [guideSpecialty, setGuideSpecialty] = useState('');
  const [guideDailyRate, setGuideDailyRate] = useState('1500');

  useEffect(() => {
    setSelectedPortal(initialPortal);
  }, [initialPortal, open]);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setPhone(profile.phone || '+880 17');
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
    }
  }, [profile, firebaseUser]);

  if (!open) return null;

  const isBootstrappedAdmin =
    Boolean(firebaseUser?.emailVerified) &&
    firebaseUser?.email === BOOTSTRAPPED_ADMIN_EMAIL;
  const lockedRole: DashboardRole = isBootstrappedAdmin || profile?.role === 'admin'
    ? 'admin'
    : profile?.role === 'guide'
    ? 'guide'
    : 'traveler';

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
        displayName: displayName.trim() || firebaseUser.displayName || 'BhromonBangladesh Member',
        role: lockedRole === 'guide' ? 'guide' : lockedRole === 'admin' ? 'admin' : 'traveler',
        homeDivision,
        guideId: profile?.guideId,
        verifiedBadge: profile?.verifiedBadge ?? false,
        email: firebaseUser.email || profile?.email || '',
        phone: phone.trim() || '+880 1700-000000',
        nidNumber: nidNumber.trim() || undefined,
        emergencyContactName: emergencyName.trim() || undefined,
        emergencyContactPhone: emergencyPhone.trim() || undefined,
        preferredMfsMethod: mfsMethod,
        preferredMfsNumber: mfsNumber.trim() || undefined,
      };
      await saveUserAccountProfile(updated);
      onProfileSaved(updated);
      setNoticeMsg('Profile settings saved cleanly to Cloud Firestore.');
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
        preferredMfsMethod: mfsMethod,
        preferredMfsNumber: mfsNumber.trim() || undefined,
      });
      setNoticeMsg('Tour guide listing submitted to Admin KYC Approval Pipeline.');
      setGuideSpecialty('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to register guide.');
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

  const isVerifiedSignedIn = Boolean(firebaseUser && firebaseUser.emailVerified);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="BhromonBangladesh Portal Account & Auth"
      onClick={onClose}
    >
      <div
        className={`w-full ${
          isVerifiedSignedIn ? 'max-w-lg bg-white border-slate-200' : 'max-w-4xl bg-white border-slate-200'
        } border rounded-2xl p-6 space-y-5 shadow-2xl max-h-[92vh] overflow-y-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-200">
          <div>
            <p className="text-xs font-medium text-emerald-800 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5" aria-hidden="true" />
              <span>BhromonBangladesh Role-Separated Portal Auth</span>
            </p>
            <h2 className="font-display text-xl font-semibold text-slate-900 mt-0.5">
              {isVerifiedSignedIn
                ? 'Account Profile & Locked Portal Role'
                : 'Sign In to Your Dedicated Portal'}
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

        {!isVerifiedSignedIn ? (
          <PortalAuthView
            variant="modal"
            selectedPortal={selectedPortal}
            onSwitchPortal={(portal) => {
              setSelectedPortal(portal);
              onPortalSwitched?.(portal);
            }}
            firebaseUser={firebaseUser}
            profile={profile}
            openLeadsCount={openLeadsCount}
            onProfileSaved={onProfileSaved}
            onRegisterAsGuide={onRegisterAsGuide}
            onAuthComplete={onClose}
          />
        ) : (
          <div className="space-y-5 text-xs">
            {errorMsg && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800 font-medium">
                {errorMsg}
              </div>
            )}
            {noticeMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-700 rounded-xl text-xs text-emerald-950 font-medium flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
                <span>{noticeMsg}</span>
              </div>
            )}

            {/* Authenticated Session & Locked Role Summary */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-slate-900 truncate">
                    {firebaseUser?.email}
                  </p>
                  <p className="font-mono-tabular text-[11px] text-slate-500 mt-0.5 truncate">
                    UID: {firebaseUser?.uid}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-900 shrink-0">
                  <Lock className="w-3 h-3" aria-hidden="true" />
                  <span>
                    {lockedRole === 'admin'
                      ? 'Platform Admin'
                      : lockedRole === 'guide'
                      ? 'Tour Guide Partner'
                      : 'Traveler Member'}
                  </span>
                </span>
              </div>

              {backendSession && (
                <p className="text-[11px] text-slate-600 pt-1.5 border-t border-slate-200">
                  Backend Token Verified ({backendSession.role}) ·{' '}
                  {backendSession.verifiedAt.slice(0, 19).replace('T', ' ')} UTC
                </p>
              )}
              <p className="text-[11px] text-slate-500">
                Portal roles are locked per account. To use a different portal role, sign out and
                sign in through that portal&apos;s gateway.
              </p>
            </div>

            {/* Database Profile Editor */}
            <form onSubmit={handleSaveProfileToDb} className="space-y-3">
              <p className="font-semibold text-slate-900 text-sm">
                Stored Profile &amp; Contact Info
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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

            {/* Guide Marketplace Listing Onboarding (only for Guide Partners without guideId yet) */}
            {lockedRole === 'guide' && onRegisterAsGuide && !profile?.guideId && (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-emerald-800" />
                  <span>Submit Tour Guide Listing (Admin KYC Queue)</span>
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
                  Submit Guide Listing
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
