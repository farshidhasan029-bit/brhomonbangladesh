import { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  count?: number;
}

interface DashboardLayoutProps {
  roleTitle: string;
  roleSubtitle: string;
  breadcrumbCurrent: string;
  navItems: SidebarNavItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  sidebarFooter?: ReactNode;
  headerActions?: ReactNode;
  children: ReactNode;
}

export function DashboardLayout({
  roleTitle,
  roleSubtitle,
  breadcrumbCurrent,
  navItems,
  activeTab,
  onSelectTab,
  sidebarFooter,
  headerActions,
  children,
}: DashboardLayoutProps) {
  return (
    <div className="max-w-[1200px] mx-auto w-full px-4 sm:px-6 py-8 flex-1">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Left Sidebar Navigation (240px desktop, horizontal wrap/scroll on mobile) */}
        <aside
          aria-label={`${roleTitle} navigation`}
          className="w-full lg:w-60 shrink-0 bg-white border border-slate-200 rounded-xl p-4 space-y-4 lg:sticky lg:top-20"
        >
          <div className="pb-3 border-b border-slate-200">
            <p className="text-xs font-medium text-emerald-800">{roleSubtitle}</p>
            <h2 className="font-display text-lg font-semibold text-slate-900 mt-0.5 truncate">
              {roleTitle}
            </h2>
          </div>

          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`flex items-center justify-between gap-2.5 px-3 py-2.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 ${
                    isActive
                      ? 'bg-emerald-800 text-white'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.count === 'number' && item.count > 0 && (
                    <span
                      className={`font-mono-tabular text-[11px] ${
                        isActive ? 'text-emerald-100' : 'text-slate-500'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {sidebarFooter && (
            <div className="hidden lg:block pt-3 border-t border-slate-200 text-xs text-slate-600">
              {sidebarFooter}
            </div>
          )}
        </aside>

        {/* Main Workspace Canvas */}
        <div className="flex-1 min-w-0 w-full space-y-6">
          {/* Contextual Breadcrumb Header */}
          <div className="bg-white border border-slate-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-500 flex items-center gap-2 min-w-0">
              <span>BhromonBangladesh</span>
              <span aria-hidden="true">/</span>
              <span className="truncate">{roleTitle}</span>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-slate-900 truncate">{breadcrumbCurrent}</span>
            </div>
            {headerActions && <div className="flex items-center gap-2 shrink-0">{headerActions}</div>}
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
