import {
  Download,
  Mail,
  MapPin,
  ArrowRight,
  Code2,
  FolderGit2,
  CheckCircle2,
} from 'lucide-react';
import { resolveAssetUrl } from '../services/githubService';
import { getInitials } from '../utils/validation';
import { SocialIcon } from './ui/SocialIcon';

export function Hero({ data }) {
  const info = data?.personalInfo || {};
  const socialLinks = data?.socialLinks || [];
  const skills = data?.skills || [];
  const experience = data?.experience || [];
  const projects = data?.projects || [];
  const certifications = data?.certifications || [];

  const profileImg = resolveAssetUrl(info.profileImage);
  const resumeUrl = resolveAssetUrl(info.resume);
  const currentRole = experience[0];
  const topStack = skills.slice(0, 6).map((s) => s.name);

  const safeClassName = (info.name || 'Developer').replace(/[^A-Za-z0-9]/g, '') || 'Developer';

  function scrollTo(id) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-slate-200/70 bg-grid-pattern pb-20 pt-14 sm:pb-24 sm:pt-20 dark:border-slate-800/80"
    >
      {/* Ambient .NET violet + cyan glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-0 h-[26rem] w-[26rem] rounded-full bg-brand-600/15 blur-3xl dark:bg-brand-600/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-0 h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl dark:bg-cyan-500/15"
      />

      <div className="container-wide relative">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left column: Identity & CTAs */}
          <div className="animate-slide-up lg:col-span-6">
            {info.availability && (
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/90 px-3.5 py-1.5 font-mono text-xs font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                {info.availability}
              </div>
            )}

            <p className="font-mono text-xs font-medium text-brand-600 sm:text-sm dark:text-cyan-400">
              namespace {safeClassName}.Portfolio;
            </p>

            <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08] dark:text-white">
              {info.name || 'Nahid Hasan'}
            </h1>

            <p className="mt-3 bg-gradient-to-r from-brand-600 via-indigo-500 to-cyan-500 bg-clip-text text-xl font-bold text-transparent sm:text-2xl dark:from-brand-400 dark:via-indigo-300 dark:to-cyan-300">
              {info.designation || 'Software Engineer (.NET & ASP.NET Core)'}
            </p>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              {info.tagline || info.about}
            </p>

            {info.location && (
              <div className="mt-4 inline-flex items-center gap-2 font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
                <MapPin className="h-3.5 w-3.5 text-brand-600 dark:text-cyan-400" />
                {info.location}
              </div>
            )}

            {/* Dynamic Core Stack Chips */}
            {topStack.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {topStack.map((item) => (
                  <span
                    key={item}
                    className="rounded-lg border border-slate-200 bg-white/80 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300"
                  >
                    {item}
                  </span>
                ))}
              </div>
            )}

            {/* Primary Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => scrollTo('contact')} className="btn-primary px-5 py-3">
                <Mail className="h-4 w-4" />
                Hire / Contact Me
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => scrollTo('projects')}
                className="btn-secondary px-5 py-3"
              >
                <FolderGit2 className="h-4 w-4 text-brand-600 dark:text-cyan-400" />
                View Projects
              </button>

              {resumeUrl && (
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="btn-secondary px-4 py-3"
                >
                  <Download className="h-4 w-4" />
                  CV
                </a>
              )}
            </div>

            {/* Social Links */}
            {socialLinks.length > 0 && (
              <div className="mt-7 flex flex-wrap items-center gap-2.5">
                {socialLinks.map((link) => (
                  <a
                    key={link.id || link.url}
                    href={link.url}
                    target={link.url?.startsWith('mailto:') || link.url?.startsWith('tel:') ? undefined : '_blank'}
                    rel={link.url?.startsWith('mailto:') || link.url?.startsWith('tel:') ? undefined : 'noreferrer'}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-mono text-xs font-medium text-slate-700 shadow-sm transition hover:border-brand-400 hover:text-brand-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-brand-500/60 dark:hover:text-brand-300"
                  >
                    <SocialIcon platform={link.platform || link.label} className="h-3.5 w-3.5" />
                    {link.label || link.platform}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Right column: Live Interactive C# IDE Window dynamically bound to db.json */}
          <div className="lg:col-span-6">
            <div className="code-window">
              {/* Editor Title Bar */}
              <div className="flex items-center justify-between border-b border-slate-800 bg-[#111827] px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-rose-500/85" />
                  <span className="h-3 w-3 rounded-full bg-amber-400/85" />
                  <span className="h-3 w-3 rounded-full bg-emerald-500/85" />
                  <span className="ml-2 inline-flex items-center gap-1.5 rounded-md bg-slate-800/90 px-2.5 py-0.5 font-mono text-[11px] font-medium text-slate-200">
                    <Code2 className="h-3.5 w-3.5 text-brand-400" />
                    {safeClassName}.cs
                  </span>
                </div>
                <span className="font-mono text-[10px] text-slate-400">.NET 8 / C#</span>
              </div>

              {/* Profile Header Strip inside IDE */}
              <div className="flex items-center gap-4 border-b border-slate-800/80 bg-slate-900/70 px-5 py-4">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 border-brand-500/60 bg-gradient-to-br from-brand-700 to-cyan-600 shadow-md">
                  {profileImg ? (
                    <img
                      src={profileImg}
                      alt={info.name || 'Profile'}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center font-display text-lg font-extrabold text-white">
                      {getInitials(info.name)}
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-sm font-bold text-white">
                    {info.name || 'Nahid Hasan'}
                  </p>
                  <p className="truncate font-mono text-xs text-cyan-400">
                    {currentRole
                      ? `${currentRole.position} @ ${currentRole.company}`
                      : info.designation}
                  </p>
                </div>
                <span className="hidden rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-400 sm:inline-block">
                  Build: Passing
                </span>
              </div>

              {/* Syntax-Highlighted Dynamic C# Code */}
              <div className="overflow-x-auto px-5 py-5 font-mono text-xs leading-relaxed sm:text-[13px]">
                <CodeLine num={1}>
                  <span className="text-brand-400">public sealed class</span>{' '}
                  <span className="text-amber-300">SoftwareEngineer</span>
                </CodeLine>
                <CodeLine num={2}>
                  <span className="text-slate-400">{'{'}</span>
                </CodeLine>
                <CodeLine num={3} indent>
                  <span className="text-brand-400">public string</span>{' '}
                  <span className="text-sky-300">Name</span>{' '}
                  <span className="text-slate-400">=&gt;</span>{' '}
                  <span className="text-emerald-400">"{info.name || 'Nahid Hasan'}"</span>;
                </CodeLine>
                <CodeLine num={4} indent>
                  <span className="text-brand-400">public string</span>{' '}
                  <span className="text-sky-300">Focus</span>{' '}
                  <span className="text-slate-400">=&gt;</span>{' '}
                  <span className="text-emerald-400">"ASP.NET Core, Web API &amp; Enterprise ERP"</span>;
                </CodeLine>
                <CodeLine num={5} indent>
                  <span className="text-brand-400">public string</span>{' '}
                  <span className="text-sky-300">Location</span>{' '}
                  <span className="text-slate-400">=&gt;</span>{' '}
                  <span className="text-emerald-400">"{info.location || 'Dhaka, Bangladesh'}"</span>;
                </CodeLine>
                <CodeLine num={6} indent>
                  <span className="text-brand-400">public string[]</span>{' '}
                  <span className="text-sky-300">Patterns</span>{' '}
                  <span className="text-slate-400">=</span> [
                  <span className="text-emerald-400">"CQRS"</span>,{' '}
                  <span className="text-emerald-400">"Repository"</span>,{' '}
                  <span className="text-emerald-400">"Dapper"</span>,{' '}
                  <span className="text-emerald-400">"EF Core"</span>];
                </CodeLine>
                <CodeLine num={7} indent>
                  <span className="text-brand-400">public</span>{' '}
                  <span className="text-amber-300">Metrics</span>{' '}
                  <span className="text-sky-300">Portfolio</span>{' '}
                  <span className="text-slate-400">=</span>{' '}
                  <span className="text-brand-400">new</span>(
                  <span className="text-cyan-300">Skills</span>: <span className="text-orange-300">{skills.length}</span>,{' '}
                  <span className="text-cyan-300">Projects</span>: <span className="text-orange-300">{projects.length}</span>,{' '}
                  <span className="text-cyan-300">Certs</span>: <span className="text-orange-300">{certifications.length}</span>);
                </CodeLine>
                <CodeLine num={8} indent>
                  <span className="text-slate-500">// Live-synced dynamically via public/db.json</span>
                </CodeLine>
                <CodeLine num={9}>
                  <span className="text-slate-400">{'}'}</span>
                </CodeLine>
              </div>

              {/* Editor Status Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-[#111827] px-4 py-2 font-mono text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1.5 text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Synced with db.json
                </span>
                <div className="flex items-center gap-3">
                  <span>{experience.length} Roles</span>
                  <span>·</span>
                  <span>{projects.length} Projects</span>
                  <span>·</span>
                  <span>UTF-8</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function CodeLine({ num, indent = false, children }) {
  return (
    <div className="flex gap-4">
      <span className="w-5 shrink-0 select-none text-right text-slate-600">{num}</span>
      <div className={indent ? 'pl-4' : ''}>{children}</div>
    </div>
  );
}
