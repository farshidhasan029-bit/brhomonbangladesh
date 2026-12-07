import React, { useState } from 'react';
import {
  Compass,
  HandCoins,
  ShieldAlert,
  MapPin,
  Calendar,
  Home,
  Users,
  Shield,
  WifiOff,
  MessageSquare,
  HelpCircle,
  X,
  ChevronRight,
} from 'lucide-react';
import { Lang } from '../i18n/translations';

interface WebsiteFeatureGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Lang;
  onSelectFeatureAction?: (actionId: string) => void;
}

export function WebsiteFeatureGuideModal({
  isOpen,
  onClose,
  lang,
  onSelectFeatureAction,
}: WebsiteFeatureGuideModalProps) {
  const [activeTab, setActiveTab] = useState<'traveler' | 'guide' | 'admin' | 'all'>('all');

  if (!isOpen) return null;

  const features = [
    {
      id: 'traveler-portal',
      category: 'traveler',
      icon: Compass,
      title: lang === 'bn' ? '১. ট্র্যাভেলার পোর্টাল ও ট্রিপ পরিকল্পনা' : '1. Traveler Portal & Trip Planner',
      description:
        lang === 'bn'
          ? 'আপনার পছন্দের গন্তব্য নির্বাচন করুন, দৈনিক বাজেট সেট করুন, গাইড ও ইকো-রিসোর্টের সাথে দাম দর কষাকষি করুন এবং সার্ভার-স্ট্যাম্পড ভাউচার ডাউনলোড করুন।'
          : 'Post open trip requests, set daily budgets, negotiate daily wages with verified local guides, book eco-stays with bKash/Nagad advance, and download server-stamped travel vouchers.',
      actionLabel: lang === 'bn' ? 'ট্র্যাভেলার পোর্টাল খুলুন' : 'Explore Traveler Portal',
      actionId: 'traveler',
    },
    {
      id: 'guide-portal',
      category: 'guide',
      icon: HandCoins,
      title: lang === 'bn' ? '২. ট্যুর গাইড পার্টনার নেটওয়ার্ক' : '2. Tour Guide Partner Portal',
      description:
        lang === 'bn'
          ? 'স্থানীয় গাইড, ৪x৪ চাঁদের গাড়ি চালক ও টাঙ্গুয়ার হাওর নৌকা ক্যাপ্টেনদের জন্য। লাইভ ট্যুর লিড গ্রহণ করুন, রেট কার্ড কাস্টমাইজ করুন এবং তাৎক্ষণিক এমএফএস পেআউট নিন।'
          : 'Built for regional guides, 4x4 Chander Gari drivers, and boat captains. Accept traveler requests, bid on open routes, negotiate daily wages, and withdraw confirmed escort earnings instantly via bKash or Nagad.',
      actionLabel: lang === 'bn' ? 'গাইড পোর্টাল খুলুন' : 'Open Guide Portal',
      actionId: 'guide',
    },
    {
      id: 'admin-console',
      category: 'admin',
      icon: ShieldAlert,
      title: lang === 'bn' ? '৩. অ্যাডমিন ও সেফটি অপারেশন কনসোল' : '3. Admin & Safety Operations Console',
      description:
        lang === 'bn'
          ? 'গাইড কেওয়াইসি ভেরিফিকেশন, পর্যটন পুলিশ ক্লিয়ারেন্স স্ট্যাম্পিং, রিসোর্ট ট্রানজ্যাকশন অডিট এবং লাইভ ওয়েদার ও পাহাড়ি সড়ক সতর্কতা ব্রডকাস্ট।'
          : 'KYC identity verification for regional guides, tourist police clearance checks, MFS stay booking audits, destination entry protocol controls, and emergency weather broadcasting.',
      actionLabel: lang === 'bn' ? 'অ্যাডমিন কনসোল খুলুন' : 'Open Admin Console',
      actionId: 'admin',
    },
    {
      id: 'live-map',
      category: 'all',
      icon: MapPin,
      title: lang === 'bn' ? '৪. লাইভ গুগল ম্যাপ ও মাল্টি-মোডাল ট্রানজিট' : '4. Live Map & Multi-Modal Transit',
      description:
        lang === 'bn'
          ? 'ঢাকা থেকে সাজেক, বান্দরবান, সিলেট ও সুন্দরবন রুটের রিয়েল-টাইম দূরত্ব, সময়, বাস/ট্রেন/ফেরি কানেক্টিভিটি এবং খরচ হিসাব।'
          : 'Interactive Google Maps integration with route planning, transit modes (Bus, CNG, Jeep, Boat, Train), travel times, and distance matrices across Bangladesh.',
      actionLabel: lang === 'bn' ? 'ম্যাপ দেখুন' : 'View Live Map',
      actionId: 'live-map',
    },
    {
      id: 'eco-stays',
      category: 'all',
      icon: Home,
      title: lang === 'bn' ? '৫. ইকো-রিসোর্ট ও কটেজ বুকিং' : '5. Eco-Stays & Cottage Bookings',
      description:
        lang === 'bn'
          ? 'সাজেক মেঘপুঞ্জি কটেজ, রুইলুই পাড়া ও হাওরের ঐতিহ্যবাহী হাউসবোটে নিরাপদে রুম বুক করুন।'
          : 'Book authentic eco-cottages, wooden hill resorts, and traditional houseboats with secure 30% MFS advance deposits and instant confirmation.',
      actionLabel: lang === 'bn' ? 'রিসোর্ট দেখুন' : 'Explore Stays',
      actionId: 'stays',
    },
    {
      id: 'offline-vault',
      category: 'all',
      icon: WifiOff,
      title: lang === 'bn' ? '৬. অফলাইন ইমার্জেন্সি ভল্ট' : '6. Offline Emergency Vault',
      description:
        lang === 'bn'
          ? 'ইন্টারনেট না থাকলেও স্থানীয় ট্যুরিস্ট পুলিশ, বিজিবি চেকপোস্ট ও গাইড হেল্পলাইন নম্বরে সরাসরি কল করার অফলাইন ভল্ট।'
          : 'Cached emergency contacts, tourist police hotlines, and offline survival guides accessible even in remote hill tracts with no cellular coverage.',
      actionLabel: lang === 'bn' ? 'অফলাইন ভল্ট খুলুন' : 'Open Offline Vault',
      actionId: 'vault',
    },
    {
      id: 'community-qa',
      category: 'all',
      icon: MessageSquare,
      title: lang === 'bn' ? '৭. কমিউনিটি প্রশ্নোত্তর ও নিরাপত্তা ফোরাম' : '7. Community Q&A & Safety Forum',
      description:
        lang === 'bn'
          ? 'পাহাড় ও হাওর ভ্রমণের রিয়েল-টাইম আপডেট, রোডের অবস্থা এবং অভিজ্ঞ পর্যটক ও স্থানীয় গাইডদের প্রশ্নোত্তর।'
          : 'Crowdsourced road conditions, weather updates, permit requirements, and answers from experienced travelers and verified local guides.',
      actionLabel: lang === 'bn' ? 'ফোরাম দেখুন' : 'View Community Q&A',
      actionId: 'safety',
    },
  ];

  const filteredFeatures =
    activeTab === 'all'
      ? features
      : features.filter((f) => f.category === activeTab || f.category === 'all');

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="feature-guide-title"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col border border-slate-200">
        {/* Modal Header */}
        <div className="p-6 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-800 flex items-center justify-center text-white">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 id="feature-guide-title" className="text-lg font-bold font-display">
                {lang === 'bn' ? 'ওয়েবসাইট গাইড ও ফিচার ডিরেক্টরি' : 'Website Feature Guide & Directory'}
              </h2>
              <p className="text-xs text-slate-300">
                {lang === 'bn'
                  ? 'এই ওয়েবসাইটের সমস্ত ফিচার এবং তাদের কার্যকারিতা সহজে জানুন'
                  : 'Easily understand and navigate all features and functions of BhromonBangladesh'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close feature guide"
            className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="px-6 py-3 bg-slate-100 border-b border-slate-200 flex items-center gap-2 overflow-x-auto shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'all'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-200 border border-slate-200'
            }`}
          >
            {lang === 'bn' ? 'সকল ফিচার' : 'All Features'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('traveler')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'traveler'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-200 border border-slate-200'
            }`}
          >
            {lang === 'bn' ? 'ট্র্যাভেলার পোর্টাল' : 'Traveler Portal'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('guide')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'guide'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-200 border border-slate-200'
            }`}
          >
            {lang === 'bn' ? 'গাইড পার্টনার' : 'Guide Partner'}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('admin')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'admin'
                ? 'bg-purple-800 text-white shadow-xs'
                : 'bg-white text-slate-600 hover:bg-slate-200 border border-slate-200'
            }`}
          >
            {lang === 'bn' ? 'অ্যাডমিন কনসোল' : 'Admin Console'}
          </button>
        </div>

        {/* Feature Cards List */}
        <div className="p-6 overflow-y-auto space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredFeatures.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.id}
                  className="p-5 rounded-2xl border border-slate-200 hover:border-emerald-700/40 bg-slate-50/60 hover:bg-white transition-all shadow-xs flex flex-col justify-between gap-4 group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-900 flex items-center justify-center font-bold">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                        {feat.category}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-900 transition-colors">
                      {feat.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{feat.description}</p>
                  </div>

                  {onSelectFeatureAction && (
                    <button
                      type="button"
                      onClick={() => {
                        onSelectFeatureAction(feat.actionId);
                        onClose();
                      }}
                      className="inline-flex items-center justify-between w-full px-3 py-2 text-xs font-semibold text-emerald-900 bg-emerald-50 hover:bg-emerald-800 hover:text-white rounded-xl transition-colors cursor-pointer"
                    >
                      <span>{feat.actionLabel}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-100 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600 shrink-0">
          <span>{lang === 'bn' ? 'যেকোনো সময় এই গাইডটি দেখতে পারেন' : 'You can review this feature guide anytime'}</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold transition-colors cursor-pointer"
          >
            {lang === 'bn' ? 'বন্ধ করুন' : 'Got it, let\'s explore'}
          </button>
        </div>
      </div>
    </div>
  );
}
