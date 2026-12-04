import { AlertCircle, ArrowLeft, LogOut, ShieldAlert, ShieldCheck, UserCheck } from 'lucide-react';
import { Lang } from '../i18n/translations';
import { AccountRole } from '../services/firestoreSync';

interface AccessRestrictedGuardProps {
  lang: Lang;
  currentRole: AccountRole | 'guest';
  requiredRole: AccountRole;
  userDisplayName?: string | null;
  userEmail?: string | null;
  onNavigateToAuthorized: () => void;
  onOpenAuthModal: () => void;
  onSignOut?: () => Promise<void>;
}

export function AccessRestrictedGuard({
  lang,
  currentRole,
  requiredRole,
  userDisplayName,
  userEmail,
  onNavigateToAuthorized,
  onOpenAuthModal,
  onSignOut,
}: AccessRestrictedGuardProps) {
  const isGuest = currentRole === 'guest';

  const roleLabels: Record<AccountRole | 'guest', { en: string; bn: string }> = {
    guest: { en: 'Public Visitor (Guest)', bn: 'সাধারণ পরিদর্শক (অতিথি)' },
    traveler: { en: 'Traveler Member', bn: 'ভ্রমণকারী সদস্য' },
    guide: { en: 'Tour Guide Partner', bn: 'ট্যুর গাইড পার্টনার' },
    admin: { en: 'Platform Administrator', bn: 'প্ল্যাটফর্ম অ্যাডমিনিস্ট্রেটর' },
  };

  const portalNames: Record<AccountRole, { en: string; bn: string }> = {
    traveler: { en: 'Traveler Dashboard', bn: 'ভ্রমণকারী ড্যাশবোর্ড' },
    guide: { en: 'Tour Guide Partner Portal', bn: 'ট্যুর গাইড পার্টনার পোর্টাল' },
    admin: { en: 'Administrator Operations Console', bn: 'অ্যাডমিনিস্ট্রেটর কন্ট্রোল কনসোল' },
  };

  const currentRoleName = roleLabels[currentRole][lang];
  const targetPortalName = portalNames[requiredRole][lang];

  const getReasonText = () => {
    if (requiredRole === 'guide') {
      if (currentRole === 'traveler') {
        return lang === 'bn'
          ? 'আপনার অ্যাকাউন্টটি একজন ভ্রমণকারী (Traveler) হিসেবে নিবন্ধিত। ট্যুর গাইড পার্টনারদের বুকিং পরিচালনা, রেট কার্ড এবং বিকাশ/নগদ উত্তোলন ডেটাতে ভ্রমণকারীদের প্রবেশ সম্পূর্ণ নিষিদ্ধ।'
          : 'Your account is registered as a Traveler. Access to tour inquiry feeds, partner rate cards, and MFS wallet payouts is strictly reserved for verified Tour Guides.';
      }
      return lang === 'bn'
        ? 'এই পোর্টালে প্রবেশের জন্য যাচাইকৃত ট্যুর গাইড অ্যাকাউন্ট দিয়ে সাইন ইন করতে হবে।'
        : 'Sign in with a verified Tour Guide Partner account to access this portal.';
    }

    if (requiredRole === 'admin') {
      return lang === 'bn'
        ? 'এই কনসোলে সংবেদনশীল প্ল্যাটফর্ম অপারেশন রয়েছে (গাইড কেওয়াইসি অনুমোদন, জরুরি সতর্কতা সম্প্রচার এবং ট্রানজ্যাকশন অডিট)। শুধুমাত্র অনুমোদিত অ্যাডমিনিস্ট্রেটরদের প্রবেশের অনুমতি রয়েছে।'
        : 'This console contains privileged platform operations (Guide KYC approval, national safety broadcasts, and MFS transaction audits). Access is strictly restricted to verified Administrators.';
    }

    // requiredRole === 'traveler'
    return lang === 'bn'
      ? `আপনি বর্তমানে একজন ${currentRoleName} হিসেবে সাইন ইন করা আছেন। ব্যক্তিগত ভ্রমণ পরিকল্পনা ও বুকিংয়ের জন্য ভ্রমণকারী হিসেবে সাইন ইন করুন।`
      : `You are currently logged in with a ${currentRoleName} profile. To plan and book personal trips, please switch to a Traveler account.`;
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center p-4 sm:p-6 bg-slate-50">
      <div className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
        {/* Header with lock/shield alert */}
        <div className="flex items-start gap-4 pb-5 border-b border-slate-200">
          <div className="w-12 h-12 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider rounded-md bg-red-100 text-red-800">
              {lang === 'bn' ? 'অননুমোদিত প্রবেশাধিকার' : 'Access Restricted · RBAC Security'}
            </span>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 mt-1">
              {targetPortalName}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {lang === 'bn'
                ? 'অনুমোদনহীন ড্যাশবোর্ড বিচ্ছিন্নকরণ নীতি বলবৎ রয়েছে'
                : 'Role-Based Access Control & Strict Dashboard Separation Enforced'}
            </p>
          </div>
        </div>

        {/* Account Identity Context Card */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500 font-medium">
              {lang === 'bn' ? 'বর্তমান সক্রিয় লগইন:' : 'Active Session:'}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
              <UserCheck className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
              {isGuest
                ? lang === 'bn'
                  ? 'কোনো অ্যাকাউন্ট নেই (অতিথি)'
                  : 'Unauthenticated Guest'
                : userDisplayName || userEmail || 'Authenticated Member'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 text-xs">
            <div>
              <p className="text-slate-500 text-[11px]">
                {lang === 'bn' ? 'আপনার বর্তমান ভূমিকা:' : 'Your Active Role:'}
              </p>
              <p className="font-bold text-slate-900 uppercase tracking-tight mt-0.5">
                {currentRole}
              </p>
            </div>
            <div>
              <p className="text-slate-500 text-[11px]">
                {lang === 'bn' ? 'প্রয়োজনীয় ভূমিকা:' : 'Required Role:'}
              </p>
              <p className="font-bold text-emerald-800 uppercase tracking-tight mt-0.5">
                {requiredRole}
              </p>
            </div>
          </div>
        </div>

        {/* Plain language explanation */}
        <div className="flex items-start gap-3 bg-amber-50/70 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-950">
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">{getReasonText()}</p>
        </div>

        {/* Action buttons */}
        <div className="space-y-2.5 pt-2">
          {!isGuest && (
            <button
              type="button"
              onClick={onNavigateToAuthorized}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>
                {lang === 'bn'
                  ? `আমার অনুমোদিত ${currentRoleName} ড্যাশবোর্ডে ফিরে যান`
                  : `Return to My Authorized ${currentRoleName} Dashboard`}
              </span>
            </button>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-800 bg-white hover:bg-slate-100 border border-slate-300 rounded-xl transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-800" aria-hidden="true" />
              <span>
                {isGuest
                  ? lang === 'bn'
                    ? 'অ্যাকাউন্টে সাইন ইন করুন'
                    : 'Sign In with Required Role'
                  : lang === 'bn'
                  ? 'অ্যাকাউন্ট পরিবর্তন করুন'
                  : 'Switch Account / Role'}
              </span>
            </button>

            {onSignOut && !isGuest && (
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>{lang === 'bn' ? 'সাইন আউট করুন' : 'Sign Out'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Security badge footer */}
        <p className="text-[11px] text-center text-slate-400">
          BrhomonBD Bangladesh Tourism Platform · Cryptographic RBAC Session Isolation
        </p>
      </div>
    </div>
  );
}
