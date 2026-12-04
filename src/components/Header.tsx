import { useState } from 'react';
import { Menu, UserCheck, X } from 'lucide-react';
import { Lang, TRANSLATIONS } from '../i18n/translations';

export type DashboardRole = 'traveler' | 'guide' | 'admin';
export type HomeSection = 'top' | 'destinations' | 'live-map' | 'plan-trip' | 'safety';

interface HeaderProps {
  lang: Lang;
  activeDashboard: DashboardRole;
  activeSection: HomeSection;
  onNavigateHome: (section: HomeSection) => void;
  onSelectDashboard: (role: DashboardRole) => void;
  accountLabel: string | null;
  onOpenAccount: () => void;
}

export function Header({
  lang,
  activeDashboard,
  activeSection,
  onNavigateHome,
  onSelectDashboard,
  accountLabel,
  onOpenAccount,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = TRANSLATIONS[lang].nav;

  const navItems: {
    id: string;
    label: string;
    active: boolean;
    onClick: () => void;
  }[] = [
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
      id: 'guide',
      label: t.guideDash,
      active: activeDashboard === 'guide',
      onClick: () => onSelectDashboard('guide'),
    },
    {
      id: 'admin',
      label: t.adminDash,
      active: activeDashboard === 'admin',
      onClick: () => onSelectDashboard('admin'),
    },
  ];

  const primaryBtnLabel = accountLabel
    ? accountLabel
    : lang === 'bn'
    ? 'সাইন ইন / অ্যাকাউন্ট'
    : 'Sign In / Account';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigateHome('top')}
          className="font-display text-xl font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded-sm"
        >
          BrhomonBD
        </button>

        {/* Zone 2: Clean Single-Line Editorial Links (Tourism Thailand rhythm) */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              aria-current={item.active ? 'page' : undefined}
              className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                item.active
                  ? 'text-emerald-900 border-emerald-800'
                  : 'text-slate-600 border-transparent hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Single Primary Account / Sign In Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAccount}
            className="hidden sm:inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
          >
            <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="max-w-[150px] truncate">{primaryBtnLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-slate-700 hover:text-slate-900 rounded-lg border border-slate-200 bg-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1.5">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                item.onClick();
                setMobileOpen(false);
              }}
              className={`w-full text-left py-2.5 px-3 text-sm font-medium rounded-lg cursor-pointer ${
                item.active
                  ? 'bg-emerald-50 text-emerald-900 font-semibold'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenAccount();
            }}
            className="w-full mt-2 py-2.5 px-4 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            {primaryBtnLabel}
          </button>
        </div>
      )}
    </header>
  );
}
