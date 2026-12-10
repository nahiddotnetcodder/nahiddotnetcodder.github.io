import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { SocialIcon } from './ui/SocialIcon';

export function Footer({ data, previewMode = false }) {
  const info = data?.personalInfo || {};
  const socialLinks = data?.socialLinks || [];
  const year = new Date().getFullYear();

  return (
    <footer className="px-4 pb-6 pt-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl rounded-3xl border border-slate-200/90 bg-white px-6 py-8 shadow-sm sm:px-8 dark:border-slate-800/90 dark:bg-slate-900/80">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="text-center sm:text-left">
            <p className="font-mono text-sm font-bold text-slate-900 dark:text-white">
              <span className="text-brand-600 dark:text-brand-400">&lt;</span>
              {(info.name || 'Nahid Hasan').replace(/\s+/g, '')}
              <span className="text-cyan-600 dark:text-cyan-400"> /&gt;</span>
            </p>
            <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
              © {year} {info.name || 'Nahid Hasan'} · Software Engineer (.NET &amp; ASP.NET Core)
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            {socialLinks.map((link) => (
              <a
                key={link.id || link.url}
                href={link.url}
                target={
                  link.url?.startsWith('mailto:') || link.url?.startsWith('tel:')
                    ? undefined
                    : '_blank'
                }
                rel={
                  link.url?.startsWith('mailto:') || link.url?.startsWith('tel:')
                    ? undefined
                    : 'noreferrer'
                }
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:-translate-y-0.5 hover:border-brand-400 hover:text-brand-700 dark:border-slate-700 dark:text-slate-400 dark:hover:border-brand-500/60 dark:hover:text-cyan-300"
                aria-label={link.label || link.platform}
                title={link.label || link.platform}
              >
                <SocialIcon platform={link.platform || link.label} className="h-4 w-4" />
              </a>
            ))}

            {!previewMode && (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3.5 py-2 font-mono text-xs font-medium text-slate-500 transition hover:border-brand-400 hover:text-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:text-white"
                title="Admin Login"
              >
                <Lock className="h-3.5 w-3.5" />
                Admin
              </Link>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
