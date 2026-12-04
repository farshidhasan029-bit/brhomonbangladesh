import { PhoneCall, Trash2, WifiOff, X } from 'lucide-react';
import { EMERGENCY_CONTACTS } from '../data/bangladeshPlatformData';
import { SavedStayBooking } from './StaysSection';
import { SavedGuideBooking } from './GuidesSection';

interface OfflineVaultModalProps {
  open: boolean;
  onClose: () => void;
  savedRoutes: string[];
  stayBookings: SavedStayBooking[];
  guideBookings: SavedGuideBooking[];
  onClearRoutes: () => void;
}

export function OfflineVaultModal({
  open,
  onClose,
  savedRoutes,
  stayBookings,
  guideBookings,
  onClearRoutes,
}: OfflineVaultModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="offline-vault-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <p className="text-xs font-medium text-emerald-800 flex items-center gap-1.5">
              <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
              <span>PWA Local Storage · Available Without Signal</span>
            </p>
            <h3 id="offline-vault-title" className="font-display text-2xl font-semibold text-slate-900 mt-1">
              Offline Trip Pass &amp; Emergency Vault
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close offline vault"
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg border border-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Saved Transit Routes */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-900">Saved Multi-Modal Routes</h4>
            {savedRoutes.length > 0 && (
              <button
                type="button"
                onClick={onClearRoutes}
                className="text-xs text-slate-500 hover:text-red-700 inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
          </div>
          {savedRoutes.length === 0 ? (
            <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-3">
              No saved routes yet. Click “Save Route Offline” in the Multi-Modal Transit planner.
            </p>
          ) : (
            <ul className="space-y-2">
              {savedRoutes.map((r, idx) => (
                <li
                  key={idx}
                  className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 leading-relaxed"
                >
                  {r}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Saved Stays & Guide Contacts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-slate-900">Stay Confirmations</h4>
            {stayBookings.length === 0 ? (
              <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-3">
                No cached stay vouchers yet.
              </p>
            ) : (
              stayBookings.map((b) => (
                <div key={b.id} className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs">
                  <p className="font-semibold text-slate-900">{b.stayName}</p>
                  <p className="text-slate-600 mt-0.5">
                    {b.id} · {b.checkInDate} ({b.nights}N)
                  </p>
                </div>
              ))
            )}
          </div>

          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-slate-900">Guide Offline Contacts</h4>
            {guideBookings.length === 0 ? (
              <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-3">
                No cached guide contacts yet.
              </p>
            ) : (
              guideBookings.map((g) => (
                <div key={g.id} className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs">
                  <p className="font-semibold text-slate-900">{g.guideName}</p>
                  <p className="font-mono-tabular text-emerald-900 mt-0.5">{g.phone}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Always-Available Emergency SOS Numbers */}
        <div className="space-y-2 pt-2 border-t border-slate-200">
          <h4 className="text-sm font-semibold text-slate-900">
            Cached Emergency &amp; Tourist Police Numbers
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {EMERGENCY_CONTACTS.slice(0, 4).map((c) => (
              <a
                key={c.id}
                href={`tel:${c.phone.replace(/[^0-9+]/g, '')}`}
                className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs hover:bg-slate-100"
              >
                <span className="text-slate-800 font-medium truncate pr-2">{c.agency}</span>
                <span className="font-mono-tabular font-semibold text-red-700 inline-flex items-center gap-1 shrink-0">
                  <PhoneCall className="w-3 h-3" />
                  {c.phone}
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
