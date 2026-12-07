import { useState } from 'react';
import {
  ChevronDown,
  Compass,
  Globe,
  HandCoins,
  HelpCircle,
  LogOut,
  Menu,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { Lang } from '../i18n/translations';
import { AccountRole } from '../services/firestoreSync';
import { GuideTab } from './dashboards/TourGuideDashboard';
import { AdminTab } from './dashboards/AdminDashboard';
import { Destination } from '../data/destinations';
import { RegionalDestinationsExplorer } from './RegionalDestinationsExplorer';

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
  onSelectPortal?: (portal: DashboardRole) => void;
  activeGuideTab?: GuideTab;
  onSelectGuideTab?: (tab: GuideTab) => void;
  activeAdminTab?: AdminTab;
  onSelectAdminTab?: (tab: AdminTab) => void;
  accountLabel: string | null;
  onOpenAccount: (portal?: DashboardRole) => void;
  onSignOut?: () => Promise<void>;
  destinations?: Destination[];
  onInspectDestination?: (dest: Destination) => void;
  onSelectDivision?: (division: string) => void;
  onOpenFeatureGuide?: () => void;
}

export function Header({
  lang,
  onToggleLang,
  userRole,
  activeDashboard,
  activeSection,
  onNavigateHome,
  onSelectPortal,
  activeGuideTab = 'overview',
  onSelectGuideTab,
  activeAdminTab = 'overview',
  onSelectAdminTab,
  accountLabel,
  onOpenAccount,
  onSignOut,
  destinations,
  onInspectDestination,
  onSelectDivision,
  onOpenFeatureGuide,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [destinationsDropdownOpen, setDestinationsDropdownOpen] = useState(false);
  const [portalsDropdownOpen, setPortalsDropdownOpen] = useState(false);

  interface NavItem {
    id: string;
    label: string;
    active: boolean;
    hasDropdown?: boolean;
    onClick: () => void;
  }

  let navItems: NavItem[] = [];

  if (userRole === 'guide') {
    navItems = [
      {
        id: 'guide-overview',
        label: lang === 'bn' ? 'পরিসংখ্যান' : 'Overview & Stats',
        active: activeGuideTab === 'overview',
        onClick: () => onSelectGuideTab?.('overview'),
      },
      {
        id: 'guide-requests',
        label: lang === 'bn' ? 'ট্যুর অনুরোধ' : 'Requests & Leads',
        active: activeGuideTab === 'requests',
        onClick: () => onSelectGuideTab?.('requests'),
      },
      {
        id: 'guide-calendar',
        label: lang === 'bn' ? 'ক্যালেন্ডার ও রেট' : 'Calendar & Rates',
        active: activeGuideTab === 'calendar',
        onClick: () => onSelectGuideTab?.('calendar'),
      },
      {
        id: 'guide-checklists',
        label: lang === 'bn' ? 'চেকপোস্ট ও জরুরি' : 'Checkpost Ops & SOS',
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
  } else if (userRole === 'guest' && activeDashboard !== 'traveler') {
    // Guest viewing /guide or /admin login portal — show clean 3-portal navigation
    navItems = [
      {
        id: 'portal-traveler',
        label: lang === 'bn' ? 'ট্র্যাভেলার পোর্টাল' : 'Traveler Portal',
        active: false,
        onClick: () => onSelectPortal?.('traveler'),
      },
      {
        id: 'portal-guide',
        label: lang === 'bn' ? 'ট্যুর গাইড পার্টনার' : 'Tour Guide Partner',
        active: activeDashboard === 'guide',
        onClick: () => onSelectPortal?.('guide'),
      },
      {
        id: 'portal-admin',
        label: lang === 'bn' ? 'অ্যাডমিন কনসোল' : 'Admin Operations',
        active: activeDashboard === 'admin',
        onClick: () => onSelectPortal?.('admin'),
      },
    ];
  } else {
    navItems = [
      {
        id: 'destinations',
        label: lang === 'bn' ? 'গন্তব্যসমূহ' : 'Destinations',
        active:
          (activeDashboard === 'traveler' && activeSection === 'destinations') ||
          destinationsDropdownOpen,
        hasDropdown: true,
        onClick: () => {
          setDestinationsDropdownOpen((prev) => !prev);
          onNavigateHome('destinations');
        },
      },
      {
        id: 'live-map',
        label: lang === 'bn' ? 'লাইভ গুগল ম্যাপ' : 'Live Map',
        active: activeDashboard === 'traveler' && activeSection === 'live-map',
        onClick: () => {
          setDestinationsDropdownOpen(false);
          onNavigateHome('live-map');
        },
      },
      {
        id: 'plan-trip',
        label: lang === 'bn' ? 'ভ্রমণ পরিকল্পনা' : 'Plan Your Trip',
        active: activeDashboard === 'traveler' && activeSection === 'plan-trip',
        onClick: () => {
          setDestinationsDropdownOpen(false);
          onNavigateHome('plan-trip');
        },
      },
      {
        id: 'stays',
        label: lang === 'bn' ? 'ইকো-রিসোর্ট ও কটেজ' : 'Eco-Stays',
        active: activeDashboard === 'traveler' && activeSection === 'stays',
        onClick: () => {
          setDestinationsDropdownOpen(false);
          onNavigateHome('stays');
        },
      },
      {
        id: 'guides',
        label: lang === 'bn' ? 'ভেরিফাইড গাইড' : 'Tour Guides',
        active: activeDashboard === 'traveler' && activeSection === 'guides',
        onClick: () => {
          setDestinationsDropdownOpen(false);
          onNavigateHome('guides');
        },
      },
      {
        id: 'safety',
        label: lang === 'bn' ? 'নিরাপত্তা ও জরুরি সেবা' : 'Safety & SOS',
        active: activeDashboard === 'traveler' && activeSection === 'safety',
        onClick: () => {
          setDestinationsDropdownOpen(false);
          onNavigateHome('safety');
        },
      },
    ];
  }

  const guestPrimaryLabel =
    activeDashboard === 'guide'
      ? lang === 'bn'
        ? 'গাইড লগইন'
        : 'Guide Login'
      : activeDashboard === 'admin'
      ? lang === 'bn'
        ? 'অ্যাডমিন লগইন'
        : 'Admin Login'
      : lang === 'bn'
      ? 'ট্র্যাভেলার লগইন'
      : 'Traveler Login';

  const primaryBtnLabel = accountLabel ? accountLabel : guestPrimaryLabel;

  const isGuestAdminScreen = userRole === 'guest' && activeDashboard === 'admin';

  return (
    <header
      className={`sticky top-0 z-40 backdrop-blur-md border-b ${
        isGuestAdminScreen
          ? 'bg-slate-950/95 border-slate-800 text-white'
          : 'bg-white/95 border-slate-200 text-slate-900'
      }`}
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            if (userRole === 'guide') {
              onSelectGuideTab?.('overview');
            } else if (userRole === 'admin') {
              onSelectAdminTab?.('overview');
            } else {
              onSelectPortal?.('traveler');
              onNavigateHome('top');
            }
          }}
          className={`font-display text-xl font-bold tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded-sm ${
            isGuestAdminScreen ? 'text-white' : 'text-slate-900'
          }`}
        >
          BhromonBangladesh
        </button>

        {/* Zone 2: Single-line Role Navigation Links */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-5">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              aria-current={item.active ? 'page' : undefined}
              aria-expanded={item.hasDropdown ? destinationsDropdownOpen : undefined}
              className={`inline-flex items-center gap-1 text-xs font-semibold tracking-tight transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1.5 border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                item.active
                  ? item.hasDropdown
                    ? 'text-rose-600 border-rose-600'
                    : isGuestAdminScreen
                    ? 'text-purple-400 border-purple-500'
                    : 'text-emerald-900 border-emerald-800'
                  : isGuestAdminScreen
                  ? 'text-slate-400 border-transparent hover:text-white'
                  : 'text-slate-600 border-transparent hover:text-slate-900'
              }`}
            >
              <span>{item.label}</span>
              {item.hasDropdown && (
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    destinationsDropdownOpen ? 'rotate-180 text-rose-600' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
              )}
            </button>
          ))}
        </nav>

        {/* Zone 3: Language, 3-Portal Switcher (for guests) & Primary Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          {onOpenFeatureGuide && (
            <button
              type="button"
              onClick={onOpenFeatureGuide}
              title={lang === 'bn' ? 'ওয়েবসাইট গাইড ও ফিচার' : 'Website Guide & Features'}
              aria-label="Website Guide & Features"
              className={`hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                isGuestAdminScreen
                  ? 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5 text-emerald-800" />
              <span>{lang === 'bn' ? 'গাইড' : 'Features'}</span>
            </button>
          )}

          {onToggleLang && (
            <div
              className={`hidden sm:inline-flex items-center p-0.5 rounded-lg text-xs border ${
                isGuestAdminScreen
                  ? 'bg-slate-900 border-slate-800'
                  : 'bg-slate-100 border-slate-200'
              }`}
              role="group"
              aria-label="Language switch"
            >
              <button
                type="button"
                onClick={() => onToggleLang('en')}
                className={`inline-flex items-center gap-1 px-2 py-1 font-medium rounded-md transition-colors cursor-pointer ${
                  lang === 'en'
                    ? isGuestAdminScreen
                      ? 'bg-purple-700 text-white'
                      : 'bg-slate-900 text-white shadow-xs'
                    : isGuestAdminScreen
                    ? 'text-slate-400 hover:text-white'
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
                    ? isGuestAdminScreen
                      ? 'bg-purple-700 text-white'
                      : 'bg-slate-900 text-white shadow-xs'
                    : isGuestAdminScreen
                    ? 'text-slate-400 hover:text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                বাংলা
              </button>
            </div>
          )}

          {/* Guest 3-Portal Switcher Dropdown */}
          {userRole === 'guest' && onSelectPortal && (
            <div className="relative hidden md:block">
              <button
                type="button"
                onClick={() => setPortalsDropdownOpen((prev) => !prev)}
                aria-expanded={portalsDropdownOpen}
                className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isGuestAdminScreen
                    ? 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>{lang === 'bn' ? 'পোর্টালসমূহ' : 'Portals'}</span>
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              {portalsDropdownOpen && (
                <div
                  className="absolute right-0 mt-2 w-64 bg-white text-slate-900 border border-slate-200 rounded-xl shadow-xl p-1.5 z-50 space-y-0.5"
                  onMouseLeave={() => setPortalsDropdownOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setPortalsDropdownOpen(false);
                      onSelectPortal('traveler');
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-start gap-2.5 cursor-pointer ${
                      activeDashboard === 'traveler' ? 'bg-emerald-50 text-emerald-950' : 'hover:bg-slate-50'
                    }`}
                  >
                    <Compass className="w-4 h-4 text-emerald-800 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">1. Traveler Portal</p>
                      <p className="text-[11px] text-slate-500">Post requests &amp; negotiate fares</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPortalsDropdownOpen(false);
                      onSelectPortal('guide');
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-start gap-2.5 cursor-pointer ${
                      activeDashboard === 'guide' ? 'bg-slate-100 text-slate-900' : 'hover:bg-slate-50'
                    }`}
                  >
                    <HandCoins className="w-4 h-4 text-slate-800 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">2. Tour Guide Partner</p>
                      <p className="text-[11px] text-slate-500">Partner login, leads &amp; wage bids</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPortalsDropdownOpen(false);
                      onSelectPortal('admin');
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-start gap-2.5 cursor-pointer ${
                      activeDashboard === 'admin' ? 'bg-purple-50 text-purple-950' : 'hover:bg-slate-50'
                    }`}
                  >
                    <ShieldAlert className="w-4 h-4 text-purple-800 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">3. Admin Operations</p>
                      <p className="text-[11px] text-slate-500">Operator login, KYC &amp; safety</p>
                    </div>
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => onOpenAccount(activeDashboard)}
            className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
              userRole === 'admin' || activeDashboard === 'admin'
                ? 'bg-purple-800 hover:bg-purple-900 text-white focus-visible:ring-purple-700'
                : userRole === 'guide' || activeDashboard === 'guide'
                ? 'bg-slate-900 hover:bg-slate-800 text-white focus-visible:ring-slate-700'
                : 'bg-emerald-800 hover:bg-emerald-900 text-white focus-visible:ring-emerald-700'
            }`}
          >
            {userRole === 'admin' || activeDashboard === 'admin' ? (
              <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
            ) : userRole === 'guide' || activeDashboard === 'guide' ? (
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
            )}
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
            className={`lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
              isGuestAdminScreen
                ? 'text-slate-200 border-slate-700 bg-slate-900'
                : 'text-slate-700 hover:text-slate-900 border-slate-200 bg-white'
            }`}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Tourism Thailand Style Destinations Mega-Dropdown */}
      {destinationsDropdownOpen &&
        destinations &&
        destinations.length > 0 &&
        userRole !== 'guide' &&
        userRole !== 'admin' && (
          <div className="border-t border-slate-100 shadow-xl animate-in fade-in slide-in-from-top-1 duration-150">
            <RegionalDestinationsExplorer
              destinations={destinations}
              activeDivision="all"
              onSelectDivision={(div) => {
                onSelectDivision?.(div);
                setDestinationsDropdownOpen(false);
                onNavigateHome('destinations');
              }}
              onInspectDestination={(dest) => {
                onInspectDestination?.(dest);
                setDestinationsDropdownOpen(false);
              }}
              lang={lang}
              variant="dropdown"
              onClose={() => setDestinationsDropdownOpen(false)}
            />
          </div>
        )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white text-slate-900 px-4 py-4 space-y-2">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <span className="text-xs font-semibold text-slate-500">
              {userRole === 'guide'
                ? 'Guide Partner Menu'
                : userRole === 'admin'
                ? 'Admin Console Menu'
                : 'Navigation & Portals'}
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

          {onOpenFeatureGuide && (
            <button
              type="button"
              onClick={() => {
                onOpenFeatureGuide();
                setMobileOpen(false);
              }}
              className="w-full text-left py-2 px-3 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-900 hover:bg-emerald-100 flex items-center gap-2 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 text-emerald-800" />
              <span>{lang === 'bn' ? 'ওয়েবসাইট গাইড ও সমস্ত ফিচার' : 'Website Guide & All Features'}</span>
            </button>
          )}

          {userRole === 'guest' && onSelectPortal && (
            <div className="pt-2 border-t border-slate-100 space-y-1">
              <p className="text-[11px] font-semibold text-slate-500 px-1">Switch Portal Login</p>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onSelectPortal('traveler');
                    setMobileOpen(false);
                  }}
                  className={`py-2 px-2 text-[11px] font-semibold rounded-lg border cursor-pointer ${
                    activeDashboard === 'traveler'
                      ? 'bg-emerald-800 text-white border-emerald-800'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  Traveler
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectPortal('guide');
                    setMobileOpen(false);
                  }}
                  className={`py-2 px-2 text-[11px] font-semibold rounded-lg border cursor-pointer ${
                    activeDashboard === 'guide'
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  Tour Guide
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectPortal('admin');
                    setMobileOpen(false);
                  }}
                  className={`py-2 px-2 text-[11px] font-semibold rounded-lg border cursor-pointer ${
                    activeDashboard === 'admin'
                      ? 'bg-purple-800 text-white border-purple-800'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  Admin
                </button>
              </div>
            </div>
          )}

          <div className="pt-2 border-t border-slate-100 space-y-2">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAccount(activeDashboard);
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
