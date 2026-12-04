import { useState } from 'react';
import {
  Globe,
  LogOut,
  Menu,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { Lang, TRANSLATIONS } from '../i18n/translations';
import { AccountRole } from '../services/firestoreSync';
import { GuideTab } from './dashboards/TourGuideDashboard';
import { AdminTab } from './dashboards/AdminDashboard';

export type DashboardRole = 'traveler' | 'guide' | 'admin';
export type HomeSection =
  | 'top'
  | 'destinations'
  | 'live-map'
  | 'plan-trip'
  | 'stays'
  | 'guides'
  | 'safety';

interface HeaderProps {
  lang: Lang;
  onToggleLang?: (lang: Lang) => void;
  userRole: AccountRole | 'guest';
  activeDashboard: DashboardRole;
  activeSection: HomeSection;
  onNavigateHome: (section: HomeSection) => void;
  activeGuideTab?: GuideTab;
  onSelectGuideTab?: (tab: GuideTab) => void;
  activeAdminTab?: AdminTab;
  onSelectAdminTab?: (tab: AdminTab) => void;
  accountLabel: string | null;
  onOpenAccount: () => void;
  onSignOut?: () => Promise<void>;
}

export function Header({
  lang,
  onToggleLang,
  userRole,
  activeDashboard,
  activeSection,
  onNavigateHome,
  activeGuideTab = 'overview',
  onSelectGuideTab,
  activeAdminTab = 'overview',
  onSelectAdminTab,
  accountLabel,
  onOpenAccount,
  onSignOut,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = TRANSLATIONS[lang].nav;

  // Build role-isolated navigation items
  interface NavItem {
    id: string;
    label: string;
    active: boolean;
    onClick: () => void;
  }

  let navItems: NavItem[] = [];

  if (userRole === 'guide') {
    // Strictly Tour Guide portal links only
    navItems = [
      {
        id: 'guide-overview',
        label: lang === 'bn' ? 'পরিসংখ্যান' : 'Overview & Stats',
        active: activeGuideTab === 'overview',
        onClick: () => onSelectGuideTab?.('overview'),
      },
      {
        id: 'guide-requests',
        label: lang === 'bn' ? 'ট্যুর অনুরোধ' : 'Tour Requests',
        active: activeGuideTab === 'requests',
        onClick: () => onSelectGuideTab?.('requests'),
      },
      {
        id: 'guide-checklists',
        label: lang === 'bn' ? 'চেকপোস্ট ও অনুমতি' : 'Checklists & Permits',
        active: activeGuideTab === 'checklists',
        onClick: () => onSelectGuideTab?.('checklists'),
      },
      {
        id: 'guide-payouts',
        label: lang === 'bn' ? 'উত্তোলন ও আয়' : 'Earnings & Payouts',
        active: activeGuideTab === 'payouts',
        onClick: () => onSelectGuideTab?.('payouts'),
      },
      {
        id: 'guide-qa',
        label: lang === 'bn' ? 'প্রশ্নোত্তর ফোরাম' : 'Community Q&A',
        active: activeGuideTab === 'qa',
        onClick: () => onSelectGuideTab?.('qa'),
      },
    ];
  } else if (userRole === 'admin') {
    // Strictly Admin console links only
    navItems = [
      {
        id: 'admin-overview',
        label: lang === 'bn' ? 'প্ল্যাটফর্ম কেপিআই' : 'Platform KPIs',
        active: activeAdminTab === 'overview',
        onClick: () => onSelectAdminTab?.('overview'),
      },
      {
        id: 'admin-guides',
        label: lang === 'bn' ? 'গাইড কেওয়াইসি' : 'Guide KYC Pipeline',
        active: activeAdminTab === 'guides',
        onClick: () => onSelectAdminTab?.('guides'),
      },
      {
        id: 'admin-stays',
        label: lang === 'bn' ? 'রিসোর্ট ও ট্রানজ্যাকশন' : 'Stays & MFS Audits',
        active: activeAdminTab === 'stays',
        onClick: () => onSelectAdminTab?.('stays'),
      },
      {
        id: 'admin-destinations',
        label: lang === 'bn' ? 'প্রবেশ প্রটোকল' : 'Entry Protocols',
        active: activeAdminTab === 'destinations',
        onClick: () => onSelectAdminTab?.('destinations'),
      },
      {
        id: 'admin-safety',
        label: lang === 'bn' ? 'জরুরি ব্রডকাস্ট' : 'Safety Broadcaster',
        active: activeAdminTab === 'safety',
        onClick: () => onSelectAdminTab?.('safety'),
      },
      {
        id: 'admin-bookings',
        label: lang === 'bn' ? 'অডিট ট্রেইল' : 'Audit Trail',
        active: activeAdminTab === 'bookings',
        onClick: () => onSelectAdminTab?.('bookings'),
      },
    ];
  } else {
    // Traveler & Unauthenticated Guest links only — STRICTLY NO GUIDE OR ADMIN LINKS
    navItems = [
      {
        id: 'destinations',
        label: lang === 'bn' ? 'গন্তব্যসমূহ' : 'Destinations',
        active: activeDashboard === 'traveler' && activeSection === 'destinations',
        onClick: () => onNavigateHome('destinations'),
      },
      {
        id: 'live-map',
        label: lang === 'bn' ? 'লাইভ গুগল ম্যাপ' : 'Live Map',
        active: activeDashboard === 'traveler' && activeSection === 'live-map',
        onClick: () => onNavigateHome('live-map'),
      },
      {
        id: 'plan-trip',
        label: lang === 'bn' ? 'ভ্রমণ পরিকল্পনা' : 'Plan Your Trip',
        active: activeDashboard === 'traveler' && activeSection === 'plan-trip',
        onClick: () => onNavigateHome('plan-trip'),
      },
      {
        id: 'stays',
        label: lang === 'bn' ? 'ইকো-রিসোর্ট ও কটেজ' : 'Eco-Stays',
        active: activeDashboard === 'traveler' && activeSection === 'stays',
        onClick: () => onNavigateHome('stays'),
      },
      {
        id: 'guides',
        label: lang === 'bn' ? 'ভেরিফাইড গাইড' : 'Tour Guides',
        active: activeDashboard === 'traveler' && activeSection === 'guides',
        onClick: () => onNavigateHome('guides'),
      },
      {
        id: 'safety',
        label: lang === 'bn' ? 'নিরাপত্তা ও জরুরি সেবা' : 'Safety & SOS',
        active: activeDashboard === 'traveler' && activeSection === 'safety',
        onClick: () => onNavigateHome('safety'),
      },
    ];
  }

  const primaryBtnLabel = accountLabel
    ? accountLabel
    : lang === 'bn'
    ? 'সাইন ইন / অ্যাকাউন্ট'
    : 'Sign In / Account';

  // Role subtitle / badge on brand
  const getRoleBadge = () => {
    if (userRole === 'guide') {
      return (
        <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded-md bg-emerald-100 text-emerald-900 border border-emerald-300">
          <ShieldCheck className="w-3 h-3 text-emerald-700" />
          <span>{lang === 'bn' ? 'ট্যুর গাইড পোর্টাল' : 'Guide Partner Portal'}</span>
        </span>
      );
    }
    if (userRole === 'admin') {
      return (
        <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded-md bg-purple-100 text-purple-900 border border-purple-300">
          <ShieldAlert className="w-3 h-3 text-purple-700" />
          <span>{lang === 'bn' ? 'অ্যাডমিন কন্ট্রোল' : 'Admin Operations'}</span>
        </span>
      );
    }
    if (userRole === 'traveler') {
      return (
        <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded-md bg-slate-100 text-slate-700 border border-slate-200">
          <UserCheck className="w-3 h-3 text-emerald-700" />
          <span>{lang === 'bn' ? 'ভ্রমণকারী' : 'Traveler Portal'}</span>
        </span>
      );
    }
    return null;
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Single-element Brand Wordmark with Role Badge */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (userRole === 'guide') {
                onSelectGuideTab?.('overview');
              } else if (userRole === 'admin') {
                onSelectAdminTab?.('overview');
              } else {
                onNavigateHome('top');
              }
            }}
            className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded-sm"
          >
            BrhomonBD
          </button>
          {getRoleBadge()}
        </div>

        {/* Zone 2: Role-Dedicated Links (Tourism Thailand rhythm) */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-5">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              aria-current={item.active ? 'page' : undefined}
              className={`text-xs font-semibold tracking-tight transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1.5 border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                item.active
                  ? 'text-emerald-900 border-emerald-800'
                  : 'text-slate-600 border-transparent hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Language Toggle, Primary Account Action, and Mobile Menu */}
        <div className="flex items-center gap-2.5 shrink-0">
          {onToggleLang && (
            <div
              className="hidden sm:inline-flex items-center p-0.5 bg-slate-100 border border-slate-200 rounded-lg text-xs"
              role="group"
              aria-label="Language switch"
            >
              <button
                type="button"
                onClick={() => onToggleLang('en')}
                className={`inline-flex items-center gap-1 px-2 py-1 font-medium rounded-md transition-colors cursor-pointer ${
                  lang === 'en'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Globe className="w-3 h-3" aria-hidden="true" />
                <span>EN</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleLang('bn')}
                className={`px-2 py-1 font-medium rounded-md transition-colors cursor-pointer ${
                  lang === 'bn'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                বাংলা
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onOpenAccount}
            className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
              userRole === 'admin'
                ? 'bg-purple-900 hover:bg-purple-950 text-white focus-visible:ring-purple-700'
                : userRole === 'guide'
                ? 'bg-emerald-800 hover:bg-emerald-900 text-white focus-visible:ring-emerald-700'
                : 'bg-emerald-800 hover:bg-emerald-900 text-white focus-visible:ring-emerald-700'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="max-w-[130px] sm:max-w-[160px] truncate">{primaryBtnLabel}</span>
          </button>

          {onSignOut && userRole !== 'guest' && (
            <button
              type="button"
              onClick={() => void onSignOut()}
              title={lang === 'bn' ? 'সাইন আউট' : 'Sign Out'}
              aria-label={lang === 'bn' ? 'সাইন আউট' : 'Sign Out'}
              className="hidden md:inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 hover:text-red-700 hover:bg-red-50 border border-slate-200 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 text-slate-700 hover:text-slate-900 rounded-lg border border-slate-200 bg-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {userRole === 'guide'
                ? 'Guide Partner Menu'
                : userRole === 'admin'
                ? 'Admin Console Menu'
                : 'Navigation Menu'}
            </span>
            {onToggleLang && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onToggleLang('en')}
                  className={`px-2 py-0.5 text-xs font-medium rounded ${
                    lang === 'en' ? 'bg-slate-900 text-white' : 'text-slate-600'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => onToggleLang('bn')}
                  className={`px-2 py-0.5 text-xs font-medium rounded ${
                    lang === 'bn' ? 'bg-slate-900 text-white' : 'text-slate-600'
                  }`}
                >
                  বাংলা
                </button>
              </div>
            )}
          </div>

          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                item.onClick();
                setMobileOpen(false);
              }}
              className={`w-full text-left py-2 px-3 text-xs font-medium rounded-lg cursor-pointer ${
                item.active
                  ? 'bg-emerald-50 text-emerald-900 font-bold'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          ))}

          <div className="pt-2 border-t border-slate-100 space-y-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAccount();
              }}
              className="w-full py-2.5 px-4 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap cursor-pointer text-center"
            >
              {primaryBtnLabel}
            </button>

            {onSignOut && userRole !== 'guest' && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  void onSignOut();
                }}
                className="w-full py-2 px-4 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors cursor-pointer text-center"
              >
                {lang === 'bn' ? 'লগআউট করুন' : 'Sign Out'}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
