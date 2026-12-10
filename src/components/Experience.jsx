import { Building2, Calendar, MapPin } from 'lucide-react';
import { SectionHeading } from './ui/SectionHeading';

export function Experience({ experience = [] }) {
  return (
    <section id="experience" className="section-padding border-t border-slate-200/70 dark:border-slate-800/70">
      <div className="container-wide">
        <SectionHeading
          eyebrow="Career History"
          title="Professional Experience"
          subtitle="Track record of enterprise IT delivery, systems administration, and operational reliability."
        />

        {experience.length === 0 ? (
          <div className="card-surface p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No work experience records yet. Add your roles in the Admin Panel.
          </div>
        ) : (
          <div className="relative space-y-6 before:absolute before:bottom-2 before:left-4 before:top-2 before:w-px before:bg-slate-200 sm:before:left-6 dark:before:bg-slate-800">
            {experience.map((item) => {
              const isPresent = String(item.endDate || '').trim().toLowerCase() === 'present';
              const lines = String(item.description || '')
                .split(/\n+/)
                .map((l) => l.trim())
                .filter(Boolean);

              return (
                <article key={item.id || `${item.company}-${item.startDate}`} className="relative pl-12 sm:pl-16">
                  {/* Timeline node */}
                  <span
                    className={`absolute left-2 top-6 flex h-5 w-5 items-center justify-center rounded-full ring-4 ring-slate-50 sm:left-4 dark:ring-slate-950 ${
                      isPresent ? 'bg-emerald-500' : 'bg-brand-600 dark:bg-brand-500'
                    }`}
                  >
                    <span className="h-2 w-2 rounded-full bg-white" />
                  </span>

                  <div className="card-surface p-6 sm:p-7 hover:border-brand-300 dark:hover:border-brand-500/40">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                            {item.position}
                          </h3>
                          {isPresent && (
                            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                              Current Role
                            </span>
                          )}
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-medium text-slate-600 dark:text-slate-300">
                          <span className="inline-flex items-center gap-1.5">
                            <Building2 className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                            {item.company}
                          </span>
                          {item.location && (
                            <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                              <MapPin className="h-3.5 w-3.5" />
                              {item.location}
                            </span>
                          )}
                        </div>
                      </div>

                      <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                        <Calendar className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
                        {item.startDate} — {item.endDate || 'Present'}
                      </span>
                    </div>

                    {lines.length > 0 && (
                      <div className="mt-4 space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {lines.map((line, idx) => {
                          const isBullet = line.startsWith('•') || line.startsWith('-');
                          const clean = isBullet ? line.replace(/^[•-]\s*/, '') : line;
                          return isBullet ? (
                            <div key={idx} className="flex items-start gap-2.5">
                              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                              <span>{clean}</span>
                            </div>
                          ) : (
                            <p key={idx}>{clean}</p>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
