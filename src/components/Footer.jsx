import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { SocialIcon } from './ui/SocialIcon';

export function Footer({ data, previewMode = false }) {
  const info = data?.personalInfo || {};
  const socialLinks = data?.socialLinks || [];
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200/80 bg-white py-10 dark:border-slate-800/80 dark:bg-slate-950">
      <div className="container-wide flex flex-col items-center justify-between gap-6 sm:flex-row">
        <div className="text-center sm:text-left">
          <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
            {info.name || 'Personal Portfolio'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            © {year} {info.name || 'Portfolio Owner'}. All rights reserved.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {socialLinks.map((link) => (
            <a
              key={link.id || link.url}
              href={link.url}
              target={link.url?.startsWith('mailto:') ? undefined : '_blank'}
              rel={link.url?.startsWith('mailto:') ? undefined : 'noreferrer'}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-brand-300 hover:text-brand-700 dark:border-slate-800 dark:text-slate-400 dark:hover:border-brand-500/50 dark:hover:text-brand-300"
              aria-label={link.label || link.platform}
              title={link.label || link.platform}
            >
              <SocialIcon platform={link.platform || link.label} className="h-4 w-4" />
            </a>
          ))}

          {!previewMode && (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-500 transition hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:text-white"
              title="Admin Login"
            >
              <Lock className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}
        </div>
      </div>
    </footer>
  );
}
