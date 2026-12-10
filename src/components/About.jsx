import {
  Mail,
  Phone,
  MapPin,
  Briefcase,
  FileText,
  Layers,
  Database,
  Server,
  Layout,
} from 'lucide-react';
import { SectionHeading } from './ui/SectionHeading';
import { resolveAssetUrl } from '../services/githubService';

const ENGINEERING_PILLARS = [
  {
    icon: Server,
    title: 'ASP.NET Core & Web API',
    desc: 'RESTful backend services, MVC apps, and WinForms enterprise solutions.',
  },
  {
    icon: Layers,
    title: 'CQRS & Repository Pattern',
    desc: 'Clean, maintainable architecture with Role-Based Auth & AutoMapper.',
  },
  {
    icon: Database,
    title: 'MSSQL, Dapper & EF Core',
    desc: 'Relational modeling, LINQ, optimized SQL queries, and RDLC/Crystal reports.',
  },
  {
    icon: Layout,
    title: 'Angular & Modern UI',
    desc: 'Interactive frontends with Angular, AngularJS, TypeScript, Bootstrap & Tailwind.',
  },
];

export function About({ data }) {
  const info = data?.personalInfo || {};
  const resumeUrl = resolveAssetUrl(info.resume);
  const paragraphs = String(info.about || '')
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <section id="about" className="section-padding">
      <div className="container-wide">
        <SectionHeading
          index="01."
          eyebrow="About.cs"
          title="Engineering Profile & Focus"
          subtitle="Hands-on .NET software engineer building reliable business-critical applications."
        />

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Narrative + Engineering Pillars */}
          <div className="space-y-6 lg:col-span-7">
            <div className="card-surface p-7 sm:p-8">
              <h3 className="font-mono text-sm font-semibold text-brand-600 dark:text-cyan-400">
                // Career Summary
              </h3>
              <div className="mt-4 space-y-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {paragraphs.length > 0 ? (
                  paragraphs.map((text, idx) => <p key={idx}>{text}</p>)
                ) : (
                  <p>Add your professional introduction in the Admin Panel under Profile Settings.</p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {ENGINEERING_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="card-surface p-5 hover:border-brand-300 dark:hover:border-brand-500/40"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                      <Icon className="h-4 w-4" />
                    </span>
                    <h4 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                      {pillar.title}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {pillar.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Structured developer config card */}
          <div className="card-surface flex flex-col justify-between p-7 sm:p-8 lg:col-span-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                  engineer.profile.json
                </h3>
                <span className="rounded-md bg-brand-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                  LIVE
                </span>
              </div>

              <dl className="divide-y divide-slate-200/80 text-sm dark:divide-slate-800">
                <div className="flex items-center justify-between gap-4 py-3.5">
                  <dt className="flex items-center gap-2 font-mono text-xs text-slate-500 dark:text-slate-400">
                    <Briefcase className="h-4 w-4 text-brand-600 dark:text-cyan-400" />
                    role
                  </dt>
                  <dd className="text-right text-xs font-semibold text-slate-900 sm:text-sm dark:text-slate-100">
                    {info.designation || '—'}
                  </dd>
                </div>

                {info.location && (
                  <div className="flex items-center justify-between gap-4 py-3.5">
                    <dt className="flex items-center gap-2 font-mono text-xs text-slate-500 dark:text-slate-400">
                      <MapPin className="h-4 w-4 text-brand-600 dark:text-cyan-400" />
                      location
                    </dt>
                    <dd className="text-right text-xs font-semibold text-slate-900 sm:text-sm dark:text-slate-100">
                      {info.location}
                    </dd>
                  </div>
                )}

                {info.email && (
                  <div className="flex items-center justify-between gap-4 py-3.5">
                    <dt className="flex items-center gap-2 font-mono text-xs text-slate-500 dark:text-slate-400">
                      <Mail className="h-4 w-4 text-brand-600 dark:text-cyan-400" />
                      email
                    </dt>
                    <dd className="truncate text-right text-xs font-semibold text-brand-700 sm:text-sm dark:text-brand-400">
                      <a href={`mailto:${info.email}`} className="hover:underline">
                        {info.email}
                      </a>
                    </dd>
                  </div>
                )}

                {info.phone && (
                  <div className="flex items-center justify-between gap-4 py-3.5">
                    <dt className="flex items-center gap-2 font-mono text-xs text-slate-500 dark:text-slate-400">
                      <Phone className="h-4 w-4 text-brand-600 dark:text-cyan-400" />
                      phone
                    </dt>
                    <dd className="text-right font-mono text-xs font-semibold text-slate-900 sm:text-sm dark:text-slate-100">
                      <a href={`tel:${info.phone}`} className="hover:underline">
                        {info.phone}
                      </a>
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            {resumeUrl ? (
              <div className="mt-6 pt-2">
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary w-full justify-center"
                >
                  <FileText className="h-4 w-4" />
                  Download Full Resume (PDF)
                </a>
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3 font-mono text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                <span className="text-emerald-500">$</span> dotnet build --configuration Release
                <span className="block text-[11px] text-slate-400 dark:text-slate-500">
                  → Ready for enterprise software engineering roles.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
