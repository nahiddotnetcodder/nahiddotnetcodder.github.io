import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Code2 } from 'lucide-react';
import { SectionHeading } from './ui/SectionHeading';
import { Reveal, LUXURY_EASE } from './motion/Reveal';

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
        <Reveal>
          <SectionHeading
            index="02."
            eyebrow="TechStack.json"
            title="Technical Skills & Stack"
            subtitle="Core .NET backend frameworks, relational databases, software patterns, and frontend technologies."
          />
        </Reveal>

        {skills.length === 0 ? (
          <div className="card-surface p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No skills added yet. Manage skills from the Admin Panel.
          </div>
        ) : (
          <>
            {/* Animated category filter tabs */}
            {categories.length > 2 && (
              <Reveal delay={0.05} className="mb-8 flex flex-wrap gap-2">
                {categories.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`relative rounded-xl px-4 py-2 font-mono text-xs font-semibold transition ${
                        active
                          ? 'text-white'
                          : 'border border-slate-200 bg-white text-slate-600 hover:border-brand-300 hover:text-brand-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-brand-500/50'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="skill-filter-pill"
                          transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                          className="absolute inset-0 -z-0 rounded-xl bg-brand-600 shadow-sm shadow-brand-600/30 dark:bg-brand-500"
                        />
                      )}
                      <span className="relative z-10">{cat}</span>
                    </button>
                  );
                })}
              </Reveal>
            )}

            {/* Layout-animated skills grid */}
            <motion.div layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {filtered.map((skill, idx) => {
                  const level = Math.max(0, Math.min(100, Number(skill.level) || 0));
                  return (
                    <motion.div
                      layout
                      key={skill.id || skill.name}
                      initial={{ opacity: 0, y: 24, scale: 0.94 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9, y: -12 }}
                      transition={{
                        duration: 0.45,
                        delay: Math.min(idx * 0.035, 0.25),
                        ease: LUXURY_EASE,
                      }}
                      whileHover={{ y: -5, scale: 1.015 }}
                      className="card-surface group p-5 hover:border-brand-400 hover:shadow-lg hover:shadow-brand-500/10 dark:hover:border-brand-500/50"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110 dark:bg-brand-500/15 dark:text-brand-300">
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
                        <motion.div
                          initial={{ width: 0 }}
                          whileInView={{ width: `${level}%` }}
                          viewport={{ once: true, amount: 0.3 }}
                          transition={{ duration: 0.9, delay: 0.1, ease: LUXURY_EASE }}
                          className="h-full rounded-full bg-gradient-to-r from-brand-600 via-indigo-500 to-cyan-400"
                        />
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          </>
        )}
      </div>
    </section>
  );
}
