import { useState, useMemo } from 'react';
import { Code2 } from 'lucide-react';
import { SectionHeading } from './ui/SectionHeading';

function getTierLabel(level) {
  if (level >= 88) return 'Expert';
  if (level >= 78) return 'Advanced';
  return 'Proficient';
}

export function Skills({ skills = [] }) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = useMemo(() => {
    const unique = new Set(skills.map((s) => s.category || 'Technical'));
    return ['All', ...Array.from(unique)];
  }, [skills]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return skills;
    return skills.filter((s) => (s.category || 'Technical') === selectedCategory);
  }, [skills, selectedCategory]);

  return (
    <section
      id="skills"
      className="section-padding border-t border-slate-200/70 bg-white/70 dark:border-slate-800/80 dark:bg-slate-900/25"
    >
      <div className="container-wide">
        <SectionHeading
          index="02."
          eyebrow="TechStack.json"
          title="Technical Skills & Stack"
          subtitle="Core .NET backend frameworks, relational databases, software patterns, and frontend technologies."
        />

        {skills.length === 0 ? (
          <div className="card-surface p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No skills added yet. Manage skills from the Admin Panel.
          </div>
        ) : (
          <>
            {/* Category filter tabs */}
            {categories.length > 2 && (
              <div className="mb-8 flex flex-wrap gap-2">
                {categories.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`rounded-xl px-4 py-2 font-mono text-xs font-semibold transition ${
                        active
                          ? 'bg-brand-600 text-white shadow-sm shadow-brand-600/25 dark:bg-brand-500'
                          : 'border border-slate-200 bg-white text-slate-600 hover:border-brand-300 hover:text-brand-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-brand-500/50'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Skills grid */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((skill) => {
                const level = Math.max(0, Math.min(100, Number(skill.level) || 0));
                return (
                  <div
                    key={skill.id || skill.name}
                    className="card-surface group p-5 hover:-translate-y-0.5 hover:border-brand-400 hover:shadow-md hover:shadow-brand-500/5 dark:hover:border-brand-500/50"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                          <Code2 className="h-4 w-4" />
                        </span>
                        <div>
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                            {skill.name}
                          </h3>
                          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            {skill.category || 'Technical'} · {getTierLabel(level)}
                          </span>
                        </div>
                      </div>
                      <span className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs font-semibold text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-cyan-300">
                        {level}%
                      </span>
                    </div>

                    <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-600 via-indigo-500 to-cyan-400 transition-all duration-700"
                        style={{ width: `${level}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
