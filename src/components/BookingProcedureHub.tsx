import React from 'react';
import {
  Compass,
  TrainFront,
  BedDouble,
  UserCheck,
  FileText,
  CheckCircle2,
  ChevronRight,
  ArrowRight,
  Sparkles,
  MapPin,
  Calendar,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';
import { Destination } from '../data/destinations';
import { Lang } from '../i18n/translations';

export type PlanTab = 'transit' | 'stays' | 'guides' | 'quote' | 'trips';

interface BookingProcedureHubProps {
  destinations: Destination[];
  activeDestinationId: string | null;
  onSelectDestinationId: (id: string | null) => void;
  activePlanTab: PlanTab;
  onSelectPlanTab: (tab: PlanTab) => void;
  totalBookingsCount: number;
  staysCount: number;
  guidesCount: number;
  transitLegsCount: number;
  lang: Lang;
  onPostOpenRequest?: () => void;
}

export function BookingProcedureHub({
  destinations,
  activeDestinationId,
  onSelectDestinationId,
  activePlanTab,
  onSelectPlanTab,
  totalBookingsCount,
  staysCount,
  guidesCount,
  transitLegsCount,
  lang,
  onPostOpenRequest,
}: BookingProcedureHubProps) {
  const activeDest = destinations.find((d) => d.id === activeDestinationId) ?? destinations[0];

  const steps = [
    {
      id: 'destinations-step',
      stepNum: 1,
      title: lang === 'bn' ? '১. কোথায় যাবেন?' : '1. Pick your spot',
      summary: activeDest ? activeDest.name : 'Choose a place',
      icon: Compass,
      active: false,
      tab: null,
      actionLabel: lang === 'bn' ? 'জায়গা বদলান' : 'Change destination',
      onClick: () => {
        const el = document.getElementById('destinations');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      },
    },
    {
      id: 'transit-step',
      stepNum: 2,
      title: lang === 'bn' ? '২. কীভাবে যাবেন?' : '2. How to get there',
      summary: `${transitLegsCount} travel options`,
      icon: TrainFront,
      active: activePlanTab === 'transit',
      tab: 'transit' as PlanTab,
      actionLabel: lang === 'bn' ? 'রুট দেখুন' : 'See routes',
      onClick: () => onSelectPlanTab('transit'),
    },
    {
      id: 'stays-step',
      stepNum: 3,
      title: lang === 'bn' ? '৩. কোথায় থাকবেন?' : '3. Where to stay',
      summary: `${staysCount} cozy stays`,
      icon: BedDouble,
      active: activePlanTab === 'stays',
      tab: 'stays' as PlanTab,
      actionLabel: lang === 'bn' ? 'থাকার জায়গা দেখুন' : 'Browse stays',
      onClick: () => onSelectPlanTab('stays'),
    },
    {
      id: 'guides-step',
      stepNum: 4,
      title: lang === 'bn' ? '৪. স্থানীয় গাইড' : '4. Meet your local guide',
      summary: `${guidesCount} friendly guides`,
      icon: UserCheck,
      active: activePlanTab === 'guides',
      tab: 'guides' as PlanTab,
      actionLabel: lang === 'bn' ? 'গাইড খুঁজুন' : 'Find a guide',
      onClick: () => onSelectPlanTab('guides'),
    },
    {
      id: 'trips-step',
      stepNum: 5,
      title: lang === 'bn' ? '৫. আপনার ট্রিপ পাস' : '5. Your trip passes',
      summary: `${totalBookingsCount} ready to go`,
      icon: FileText,
      active: activePlanTab === 'trips',
      tab: 'trips' as PlanTab,
      actionLabel: lang === 'bn' ? 'পাসগুলো দেখুন' : 'View passes',
      onClick: () => onSelectPlanTab('trips'),
    },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden mb-8 transition-all">
      {/* Top Workflow Header with Active Destination Context */}
      <div className="bg-slate-900 text-white p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-800 text-emerald-100 uppercase tracking-wider">
              {lang === 'bn' ? 'আপনার ভ্রমণ সঙ্গী' : 'Your Personal Trip Planner'}
            </span>
            <span className="text-xs text-slate-400">· 5 easy steps to plan your getaway</span>
          </div>
          <h3 className="font-display text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <span>{lang === 'bn' ? 'আপনি যাচ্ছেন:' : "Where you're heading:"}</span>
            <span className="text-emerald-400 underline underline-offset-4 font-semibold">
              {lang === 'bn' ? activeDest?.nameBn : activeDest?.name}
            </span>
          </h3>
          <p className="text-xs text-slate-300">
            {activeDest?.district} · {activeDest?.durationDays}D/{activeDest?.durationNights}N · Est. ৳
            {activeDest?.priceBdt.toLocaleString('en-US')} · {activeDest?.crowdMeter}
          </p>
        </div>

        {/* Quick Destination Switcher Dropdown */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <label htmlFor="booking-dest-picker" className="text-xs text-slate-300 font-medium">
            {lang === 'bn' ? 'অন্য কোথাও যাবেন?' : 'Going somewhere else?'}
          </label>
          <select
            id="booking-dest-picker"
            value={activeDest?.id || ''}
            onChange={(e) => onSelectDestinationId(e.target.value)}
            className="px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-emerald-700 cursor-pointer"
          >
            {destinations.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.district})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 5-Step Progress Flow Pipeline */}
      <div className="p-4 sm:p-5 bg-slate-50/70 border-b border-slate-200">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {steps.map((st) => {
            const Icon = st.icon;
            return (
              <button
                key={st.id}
                type="button"
                onClick={st.onClick}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                  st.active
                    ? 'bg-emerald-900 text-white border-emerald-900 shadow-md ring-2 ring-emerald-700'
                    : 'bg-white border-slate-200 hover:border-emerald-700/50 hover:bg-slate-50 text-slate-900'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                      st.active ? 'bg-emerald-800 text-white' : 'bg-slate-100 text-emerald-800'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      st.active ? 'bg-emerald-800 text-emerald-100' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    Step {st.stepNum}
                  </span>
                </div>

                <div>
                  <h4 className="font-semibold text-xs leading-snug line-clamp-1">{st.title}</h4>
                  <p
                    className={`text-[11px] truncate mt-0.5 ${
                      st.active ? 'text-emerald-200' : 'text-slate-500'
                    }`}
                  >
                    {st.summary}
                  </p>
                </div>

                <div
                  className={`text-[11px] font-medium inline-flex items-center gap-1 pt-1 border-t ${
                    st.active
                      ? 'border-emerald-800 text-emerald-200'
                      : 'border-slate-100 text-emerald-800'
                  }`}
                >
                  <span>{st.actionLabel}</span>
                  <ChevronRight className="w-3 h-3" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Helpful Interlinked Breadcrumb & Actions Bar */}
      <div className="px-5 py-3 bg-white flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2 text-slate-600">
          <span className="font-semibold text-slate-900">
            {lang === 'bn' ? 'এরপর কী করতে চান?' : 'What would you like to do next?'}
          </span>
          <button
            type="button"
            onClick={() => onSelectPlanTab('transit')}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
              activePlanTab === 'transit'
                ? 'bg-emerald-100 text-emerald-900 font-bold'
                : 'hover:bg-slate-100 text-slate-700'
            }`}
          >
            🚌 Check Transit
          </button>
          <span>·</span>
          <button
            type="button"
            onClick={() => onSelectPlanTab('stays')}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
              activePlanTab === 'stays'
                ? 'bg-emerald-100 text-emerald-900 font-bold'
                : 'hover:bg-slate-100 text-slate-700'
            }`}
          >
            🏡 Reserve Cottage
          </button>
          <span>·</span>
          <button
            type="button"
            onClick={() => onSelectPlanTab('guides')}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
              activePlanTab === 'guides'
                ? 'bg-emerald-100 text-emerald-900 font-bold'
                : 'hover:bg-slate-100 text-slate-700'
            }`}
          >
            🧭 Hire Guide / 4x4
          </button>
          <span>·</span>
          <button
            type="button"
            onClick={() => onSelectPlanTab('quote')}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
              activePlanTab === 'quote'
                ? 'bg-emerald-100 text-emerald-900 font-bold'
                : 'hover:bg-slate-100 text-slate-700'
            }`}
          >
            📋 Custom Quote
          </button>
        </div>

        <div className="flex items-center gap-2">
          {onPostOpenRequest && (
            <button
              type="button"
              onClick={onPostOpenRequest}
              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-medium transition-colors cursor-pointer"
            >
              + Post Open Trip Request
            </button>
          )}
          <button
            type="button"
            onClick={() => onSelectPlanTab('trips')}
            className="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg font-medium transition-colors cursor-pointer"
          >
            My Trips ({totalBookingsCount})
          </button>
        </div>
      </div>
    </div>
  );
}
