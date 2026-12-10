import { Download, Mail, MapPin, ArrowRight, CheckCircle2 } from 'lucide-react';
import { resolveAssetUrl } from '../services/githubService';
import { getInitials } from '../utils/validation';
import { SocialIcon } from './ui/SocialIcon';

export function Hero({ data }) {
  const info = data?.personalInfo || {};
  const socialLinks = data?.socialLinks || [];
  const profileImg = resolveAssetUrl(info.profileImage);
  const resumeUrl = resolveAssetUrl(info.resume);

  const metrics = [
    { label: 'Core Skills', value: data?.skills?.length || 0 },
    { label: 'Roles Held', value: data?.experience?.length || 0 },
    { label: 'Projects', value: data?.projects?.length || 0 },
    { label: 'Certifications', value: data?.certifications?.length || 0 },
  ];

  function scrollToContact() {
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-slate-200/70 bg-grid-pattern pb-20 pt-14 sm:pb-24 sm:pt-20 dark:border-slate-800/70"
    >
      {/* Subtle decorative radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-brand-500/10 blur-3xl dark:bg-brand-500/15"
      />

      <div className="container-wide relative">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left copy */}
          <div className="animate-slide-up lg:col-span-7">
            {info.availability && (
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/90 px-3.5 py-1.5 text-xs font-semibold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                {info.availability}
              </div>
            )}

            <h1 className="font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.1] dark:text-white">
              {info.name || 'Your Name'}
            </h1>

            <p className="mt-3 text-xl font-semibold text-brand-700 sm:text-2xl dark:text-brand-400">
              {info.designation || 'IT Executive'}
            </p>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              {info.tagline || info.about}
            </p>

            {info.location && (
              <div className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400">
                <MapPin className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                {info.location}
              </div>
            )}

            {/* Primary Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button type="button" onClick={scrollToContact} className="btn-primary px-5 py-3">
                <Mail className="h-4 w-4" />
                Get in Touch
                <ArrowRight className="h-4 w-4" />
              </button>

              {resumeUrl && (
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="btn-secondary px-5 py-3"
                >
                  <Download className="h-4 w-4" />
                  Download CV
                </a>
              )}
            </div>

            {/* Social links */}
            {socialLinks.length > 0 && (
              <div className="mt-7 flex flex-wrap items-center gap-2.5">
                {socialLinks.map((link) => (
                  <a
                    key={link.id || link.url}
                    href={link.url}
                    target={link.url?.startsWith('mailto:') ? undefined : '_blank'}
                    rel={link.url?.startsWith('mailto:') ? undefined : 'noreferrer'}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-brand-300 hover:text-brand-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-brand-500/50 dark:hover:text-brand-300"
                  >
                    <SocialIcon platform={link.platform || link.label} className="h-3.5 w-3.5" />
                    {link.label || link.platform}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Right visual profile card */}
          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <div className="relative w-full max-w-sm">
              <div className="card-surface overflow-hidden p-4 shadow-xl shadow-slate-900/5 dark:shadow-black/30">
                <div className="relative aspect-[4/4] w-full overflow-hidden rounded-xl bg-gradient-to-br from-slate-900 via-slate-800 to-brand-900">
                  {profileImg ? (
                    <img
                      src={profileImg}
                      alt={info.name || 'Profile'}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-white">
                      <span className="flex h-24 w-24 items-center justify-center rounded-2xl border border-white/20 bg-white/10 font-display text-3xl font-extrabold tracking-tight backdrop-blur">
                        {getInitials(info.name)}
                      </span>
                      <p className="mt-4 text-sm font-semibold text-slate-200">
                        {info.name || 'Portfolio Owner'}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {info.designation || 'Upload a profile photo in Admin'}
                      </p>
                    </div>
                  )}
                </div>

                {/* Live summary strip inside card */}
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  {metrics.map((metric) => (
                    <div
                      key={metric.label}
                      className="rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/60"
                    >
                      <span className="block font-display text-xl font-extrabold text-slate-900 dark:text-white">
                        {metric.value}
                      </span>
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {metric.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Verified badge */}
              <div className="mt-3 flex items-center justify-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                Live portfolio synced with <code className="font-mono">db.json</code>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
