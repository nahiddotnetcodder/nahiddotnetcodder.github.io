import { X } from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';
import { PortfolioSections } from '../pages/Home';

export function PreviewModal({ open, onClose, data, isDark, toggleTheme }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-slate-950/75 backdrop-blur-sm animate-fade-in">
      {/* Preview Banner */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-5 py-3 text-white">
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-brand-500 px-2.5 py-0.5 text-xs font-bold">
            LIVE PREVIEW
          </span>
          <p className="text-xs text-slate-300 sm:text-sm">
            Previewing your current Admin draft before or after saving to <code className="font-mono">db.json</code>.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
        >
          <X className="h-4 w-4" />
          Close Preview
        </button>
      </div>

      {/* Scrollable full portfolio render */}
      <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950">
        <PublicLayout data={data} isDark={isDark} toggleTheme={toggleTheme} previewMode>
          <PortfolioSections data={data} previewMode />
        </PublicLayout>
      </div>
    </div>
  );
}
