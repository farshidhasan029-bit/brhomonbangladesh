import { useState } from 'react';
import { AlertTriangle, CloudSun, MessageCircle, PhoneCall, Plus, ShieldAlert, X } from 'lucide-react';
import {
  CommunityPost,
  EMERGENCY_CONTACTS,
  WeatherAlert,
} from '../data/bangladeshPlatformData';
import { Lang, TRANSLATIONS } from '../i18n/translations';

interface SafetyAndCommunitySectionProps {
  lang: Lang;
  weatherAlerts: WeatherAlert[];
  communityPosts: CommunityPost[];
  onAddPost: (region: string, question: string) => void;
  onAddReply: (postId: string, text: string) => void;
}

export function SafetyAndCommunitySection({
  lang,
  weatherAlerts,
  communityPosts,
  onAddPost,
  onAddReply,
}: SafetyAndCommunitySectionProps) {
  const t = TRANSLATIONS[lang].safety;

  const [askModalOpen, setAskModalOpen] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('Bandarban · Thanchi');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const handleSubmitQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestion.trim()) return;
    onAddPost(selectedRegion, newQuestion.trim());
    setNewQuestion('');
    setAskModalOpen(false);
  };

  const handleReplySubmit = (postId: string) => {
    const text = (replyDrafts[postId] ?? '').trim();
    if (!text) return;
    onAddReply(postId, text);
    setReplyDrafts((prev) => ({ ...prev, [postId]: '' }));
  };

  return (
    <section id="safety" className="py-16 md:py-20 border-t border-slate-200 bg-white">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-12">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-emerald-800 mb-2">{t.kicker}</p>
          <h2 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
            {t.title}
          </h2>
        </div>

        {/* Top Row: Emergency SOS & BMD Weather Advisories */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* SOS Directory */}
          <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-red-700" aria-hidden="true" />
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  {t.sosTitle}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href="tel:999"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-lg whitespace-nowrap"
                >
                  <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>SOS 999</span>
                </a>
                <a
                  href="tel:01320163599"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-900 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg whitespace-nowrap"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-emerald-800" aria-hidden="true" />
                  <span>Tourist Police (01320-163599)</span>
                </a>
              </div>
            </div>

            <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white">
              {EMERGENCY_CONTACTS.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] text-slate-500">
                      {item.type} · {item.region}
                    </p>
                    <p className="text-sm font-semibold text-slate-900">{item.agency}</p>
                    <p className="text-xs text-slate-600">{item.locationNote}</p>
                  </div>
                  <a
                    href={`tel:${item.phone.replace(/[^0-9+]/g, '')}`}
                    className="font-mono-tabular text-xs font-semibold text-emerald-800 hover:underline whitespace-nowrap shrink-0"
                  >
                    {item.phone}
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* BMD Weather & Disaster Warnings */}
          <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <CloudSun className="w-5 h-5 text-emerald-800" aria-hidden="true" />
              <h3 className="font-display text-lg font-semibold text-slate-900">
                {t.weatherTitle}
              </h3>
            </div>

            <div className="space-y-3">
              {weatherAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="p-4 bg-white border border-slate-200 rounded-xl space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-500">{alert.region}</span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        alert.severity === 'Watch'
                          ? 'text-red-700'
                          : alert.severity === 'Advisory'
                          ? 'text-amber-800'
                          : 'text-emerald-800'
                      }`}
                    >
                      {alert.severity !== 'Clear' && (
                        <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      {alert.severity}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">{alert.title}</p>
                  <p className="text-xs text-slate-600 leading-relaxed">{alert.detail}</p>
                  <p className="font-mono-tabular text-[11px] text-slate-400">
                    {alert.issuedBy} · {alert.updatedAt}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Row: Real-Time Community Q&A Feed */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-emerald-800" aria-hidden="true" />
                <h3 className="font-display text-xl font-semibold text-slate-900">{t.qaTitle}</h3>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Verified district guides &amp; recent travelers respond to live road &amp; weather
                checks (e.g., Dim Pahar mudslides, convoy delays).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAskModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ask Question</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {communityPosts
              .filter((p) => !p.flagged)
              .map((post) => (
                <div
                  key={post.id}
                  className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <p className="text-[11px] text-slate-500">
                      {post.region} · {post.author} ({post.badge}) · {post.timestamp}
                    </p>
                    <p className="text-sm font-semibold text-slate-900">{post.question}</p>

                    {post.replies.length > 0 && (
                      <div className="space-y-2 pt-2 border-t border-slate-100">
                        {post.replies.map((rep) => (
                          <div key={rep.id} className="bg-slate-50 rounded-lg p-2.5 text-xs">
                            <p className="font-semibold text-emerald-900">
                              {rep.author}{' '}
                              <span className="font-normal text-slate-500">
                                · {rep.role} · {rep.timestamp}
                              </span>
                            </p>
                            <p className="text-slate-700 mt-1 leading-relaxed">{rep.text}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2 pt-2">
                    <input
                      type="text"
                      value={replyDrafts[post.id] ?? ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                      }
                      placeholder="Share a live local update..."
                      className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-emerald-700"
                    />
                    <button
                      type="button"
                      onClick={() => handleReplySubmit(post.id)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer whitespace-nowrap"
                    >
                      Reply
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Interactive Ask Question Modal */}
      {askModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setAskModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-200">
              <div>
                <p className="text-xs font-medium text-emerald-800">Community Road &amp; Weather Q&amp;A</p>
                <h3 className="font-display text-xl font-semibold text-slate-900 mt-0.5">
                  Ask Locals &amp; Verified Guides
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAskModalOpen(false)}
                aria-label="Close question dialog"
                className="p-2 text-slate-500 hover:text-slate-900 rounded-lg border border-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitQuestion} className="space-y-4 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Target Region / Route
                </label>
                <select
                  value={selectedRegion}
                  onChange={(e) => setSelectedRegion(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                >
                  <option value="Bandarban · Thanchi">Bandarban · Thanchi &amp; Dim Pahar</option>
                  <option value="Rangamati · Sajek">Rangamati · Sajek Convoy Route</option>
                  <option value="Sunamganj · Tahirpur">Sunamganj · Tahirpur / Tanguar Haor</option>
                  <option value="Khulna · Sundarbans">Khulna · Mongla &amp; Sundarbans</option>
                  <option value="Barishal · Kuakata">Barishal · Kuakata &amp; Launch Ghat</option>
                  <option value="Cox’s Bazar · Saint Martin’s">Cox’s Bazar · Teknaf Jetty</option>
                </select>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Your Road, Convoy, or Weather Question
                </label>
                <textarea
                  rows={3}
                  required
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  placeholder="e.g. Is the Thanchi–Alikadam Dim Pahar road clear after last night's rain?"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAskModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg cursor-pointer"
                >
                  {t.postButton}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
