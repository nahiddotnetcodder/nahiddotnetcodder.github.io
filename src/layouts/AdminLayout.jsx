import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  Cpu,
  Briefcase,
  FolderGit2,
  GraduationCap,
  Award,
  Eye,
  Save,
  LogOut,
  Sun,
  Moon,
  ExternalLink,
  Menu,
  X,
  RotateCcw,
  ShieldCheck,
  Loader2,
} from 'lucide-react';

export const ADMIN_TABS = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'profile', label: 'Personal Info & Socials', icon: User },
  { id: 'skills', label: 'Skills', icon: Cpu },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'certifications', label: 'Certifications', icon: Award },
];

export function AdminLayout({
  activeTab,
  onSelectTab,
  user,
  hasUnsavedChanges,
  saving,
  onSave,
  onDiscard,
  onPreview,
  onLogout,
  isDark,
  toggleTheme,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-100/80 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 dark:border-slate-800 dark:bg-slate-900 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Portfolio Admin
              </p>
              <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                db.json CMS
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Admin sections">
          {ADMIN_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  onSelectTab(tab.id);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                  active
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-slate-200 p-4 dark:border-slate-800">
          <div className="rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-slate-950">
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              Signed in as {user?.username}
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
              Mode: {user?.mode === 'local-dev' ? 'Local Dev API' : 'Cloudflare Worker'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link to="/" className="btn-secondary flex-1 justify-center py-2 text-xs">
              <ExternalLink className="h-3.5 w-3.5" />
              Public Site
            </Link>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
              title="Sign Out"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Action Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md sm:px-6 dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:border-slate-700 dark:text-slate-300"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-display text-base font-bold text-slate-900 sm:text-lg dark:text-white">
                {ADMIN_TABS.find((t) => t.id === activeTab)?.label || 'Dashboard'}
              </h1>
            </div>
            {hasUnsavedChanges && (
              <span className="hidden items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 sm:inline-flex dark:bg-amber-500/15 dark:text-amber-300">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                Unsaved changes
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onPreview}
              className="btn-secondary py-2 text-xs sm:text-sm"
            >
              <Eye className="h-4 w-4" />
              <span className="hidden sm:inline">Preview</span>
            </button>

            {hasUnsavedChanges && (
              <button
                type="button"
                onClick={onDiscard}
                disabled={saving}
                className="btn-secondary py-2 text-xs sm:text-sm"
                title="Discard unsaved changes"
              >
                <RotateCcw className="h-4 w-4" />
                <span className="hidden md:inline">Discard</span>
              </button>
            )}

            <button
              type="button"
              onClick={onSave}
              disabled={saving || !hasUnsavedChanges}
              className="btn-primary py-2 text-xs sm:text-sm"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>{saving ? 'Saving...' : 'Save to db.json'}</span>
            </button>
          </div>
        </header>

        {/* Dev Default Credentials Warning Banner */}
        {user?.usingDefaultCredentials && (
          <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-900 sm:px-6 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-200">
            Local development mode is using default credentials (<code className="font-mono">admin</code> / <code className="font-mono">admin123</code>). Configure <code className="font-mono">LOCAL_ADMIN_PASSWORD</code> in <code className="font-mono">.env.local</code> and use PBKDF2-hashed secrets in Cloudflare Workers for production.
          </div>
        )}

        <main className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
