import {
  Cpu,
  Briefcase,
  FolderGit2,
  Award,
  GraduationCap,
  User,
  Download,
  RefreshCw,
  ArrowRight,
  Clock,
  Database,
} from 'lucide-react';

export function DashboardOverview({
  draft,
  source,
  onSelectTab,
  onReloadLatest,
  reloading,
}) {
  const stats = [
    {
      label: 'Total Skills',
      value: draft?.skills?.length || 0,
      icon: Cpu,
      tab: 'skills',
      color: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
    },
    {
      label: 'Experience Records',
      value: draft?.experience?.length || 0,
      icon: Briefcase,
      tab: 'experience',
      color: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400',
    },
    {
      label: 'Total Projects',
      value: draft?.projects?.length || 0,
      icon: FolderGit2,
      tab: 'projects',
      color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
    },
    {
      label: 'Certifications',
      value: draft?.certifications?.length || 0,
      icon: Award,
      tab: 'certifications',
      color: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
    },
  ];

  const quickLinks = [
    {
      tab: 'profile',
      title: 'Personal Info, Media & Socials',
      desc: 'Update name, title, bio, profile picture, CV/Resume PDF, and social links.',
      icon: User,
    },
    {
      tab: 'skills',
      title: 'Technical Skills',
      desc: 'Add, edit, delete, categorize, set proficiency levels, and reorder skills.',
      icon: Cpu,
    },
    {
      tab: 'experience',
      title: 'Work Experience',
      desc: 'Manage employment history, responsibilities, and current Present status.',
      icon: Briefcase,
    },
    {
      tab: 'projects',
      title: 'Projects Showcase',
      desc: 'Upload project thumbnails, add technology tags, live demos, and GitHub links.',
      icon: FolderGit2,
    },
    {
      tab: 'education',
      title: 'Education',
      desc: 'Maintain academic degrees, institutions, durations, and descriptions.',
      icon: GraduationCap,
    },
    {
      tab: 'certifications',
      title: 'Certifications',
      desc: 'Upload certificate images, issuers, dates, and credential verification links.',
      icon: Award,
    },
  ];

  function handleExportJson() {
    const blob = new Blob([`${JSON.stringify(draft, null, 2)}\n`], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `db-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const updatedAt = draft?.meta?.updatedAt
    ? new Date(draft.meta.updatedAt).toLocaleString()
    : 'Not recorded';

  return (
    <div className="space-y-8">
      {/* Welcome / Status banner */}
      <div className="card-surface flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Welcome back, {draft?.personalInfo?.name || 'Administrator'}
          </h2>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Database className="h-3.5 w-3.5 text-brand-500" />
              Storage: <strong className="font-mono text-slate-700 dark:text-slate-200">public/db.json</strong> ({source || 'api'})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-brand-500" />
              Last updated: {updatedAt}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onReloadLatest}
            disabled={reloading}
            className="btn-secondary py-2 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${reloading ? 'animate-spin' : ''}`} />
            Sync Latest
          </button>
          <button type="button" onClick={handleExportJson} className="btn-secondary py-2 text-xs">
            <Download className="h-3.5 w-3.5" />
            Export db.json
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.label}
              type="button"
              onClick={() => onSelectTab(stat.tab)}
              className="card-surface group p-5 text-left hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md dark:hover:border-brand-500/40"
            >
              <div className="flex items-center justify-between">
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.color}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-brand-600 dark:group-hover:text-brand-400" />
              </div>
              <p className="mt-4 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
                {stat.value}
              </p>
              <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                {stat.label}
              </p>
            </button>
          );
        })}
      </div>

      {/* Quick Content Management Sections */}
      <div>
        <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Content Management Sections
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.tab}
                type="button"
                onClick={() => onSelectTab(item.tab)}
                className="card-surface group flex flex-col justify-between p-5 text-left hover:border-brand-300 hover:shadow-md dark:hover:border-brand-500/40"
              >
                <div>
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition group-hover:bg-brand-50 group-hover:text-brand-700 dark:bg-slate-800 dark:text-slate-300 dark:group-hover:bg-brand-500/15 dark:group-hover:text-brand-300">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h4 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {item.desc}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-700 dark:text-brand-400">
                  Manage
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
