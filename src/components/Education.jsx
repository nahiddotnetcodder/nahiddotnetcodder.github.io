import { GraduationCap, Calendar, Award } from 'lucide-react';
import { SectionHeading } from './ui/SectionHeading';

export function Education({ education = [] }) {
  return (
    <section id="education" className="section-padding border-t border-slate-200/70 dark:border-slate-800/70">
      <div className="container-wide">
        <SectionHeading
          index="05."
          eyebrow="Education.cs"
          title="Education & Academic Track"
          subtitle="Computer Science & Engineering foundation backing enterprise software development."
        />

        {education.length === 0 ? (
          <div className="card-surface p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No education records added yet. Manage education in the Admin Panel.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {education.map((edu) => (
              <article
                key={edu.id || `${edu.institution}-${edu.degree}`}
                className="card-surface flex flex-col justify-between p-6 sm:p-7 hover:border-brand-300 dark:hover:border-brand-500/40"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                      <GraduationCap className="h-6 w-6" />
                    </span>

                    {(edu.startDate || edu.endDate) && (
                      <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-xs font-medium text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                        <Calendar className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
                        {[edu.startDate, edu.endDate].filter(Boolean).join(' — ')}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                    {edu.degree}
                    {edu.field ? ` in ${edu.field}` : ''}
                  </h3>

                  <p className="mt-1 text-sm font-semibold text-brand-700 dark:text-brand-400">
                    {edu.institution}
                  </p>

                  {edu.grade && (
                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                      <Award className="h-3.5 w-3.5" />
                      {edu.grade}
                    </div>
                  )}

                  {edu.description && (
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {edu.description}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
