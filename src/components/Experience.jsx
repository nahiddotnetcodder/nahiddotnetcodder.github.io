import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Building2, Calendar, MapPin, GitCommit } from 'lucide-react';
import { SectionHeading } from './ui/SectionHeading';
import { Reveal, LUXURY_EASE } from './motion/Reveal';

export function Experience({ experience = [] }) {
  const timelineRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 80%', 'end 65%'],
  });
  const lineScaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  return (
    <section
      id="experience"
      className="section-padding border-t border-slate-200/70 dark:border-slate-800/80"
    >
      <div className="container-wide">
        <Reveal>
          <SectionHeading
            index="03."
            eyebrow="git log --career"
            title="Work Experience"
            subtitle="Production software engineering across enterprise VAT, ERP, Hotel, and POS platforms."
          />
        </Reveal>

        {experience.length === 0 ? (
          <div className="card-surface p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No work experience records yet. Add your roles in the Admin Panel.
          </div>
        ) : (
          <div ref={timelineRef} className="relative space-y-6">
            {/* Static subtle track */}
            <div
              aria-hidden="true"
              className="absolute bottom-2 left-4 top-2 w-px bg-slate-200 sm:left-6 dark:bg-slate-800"
            />
            {/* Scroll-scrubbed live glowing git-branch line */}
            <motion.div
              aria-hidden="true"
              style={{ scaleY: lineScaleY }}
              className="absolute bottom-2 left-4 top-2 w-[2px] origin-top bg-gradient-to-b from-emerald-400 via-brand-500 to-cyan-400 sm:left-6"
            />

            {experience.map((item, idx) => {
              const isPresent = String(item.endDate || '').trim().toLowerCase() === 'present';
              const lines = String(item.description || '')
                .split(/\n+/)
                .map((l) => l.trim())
                .filter(Boolean);

              return (
                <motion.article
                  key={item.id || `${item.company}-${item.startDate}`}
                  initial={{ opacity: 0, y: 42, rotate: idx % 2 === 0 ? -1.4 : 1.4 }}
                  whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.72, delay: idx * 0.08, ease: LUXURY_EASE }}
                  className="relative pl-12 sm:pl-16"
                >
                  {/* Git commit timeline node */}
                  <motion.span
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true, amount: 0.5 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 20, delay: 0.1 }}
                    className={`absolute left-1.5 top-6 flex h-6 w-6 items-center justify-center rounded-full ring-4 ring-slate-50 sm:left-3.5 dark:ring-[#070b14] ${
                      isPresent
                        ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/40'
                        : 'bg-brand-600 text-white dark:bg-brand-500'
                    }`}
                  >
                    <GitCommit className="h-3.5 w-3.5" />
                  </motion.span>

                  <motion.div
                    whileHover={{ y: -4 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                    className="card-surface p-6 sm:p-7 hover:border-brand-400 hover:shadow-xl hover:shadow-brand-500/10 dark:hover:border-brand-500/50"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                            {item.position}
                          </h3>
                          {isPresent && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                              HEAD · Present
                            </span>
                          )}
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-medium text-slate-600 dark:text-slate-300">
                          <span className="inline-flex items-center gap-1.5 text-brand-700 dark:text-cyan-400">
                            <Building2 className="h-4 w-4" />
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
                        {lines.map((line, lineIdx) => {
                          const isBullet = line.startsWith('•') || line.startsWith('-');
                          const clean = isBullet ? line.replace(/^[•-]\s*/, '') : line;
                          return isBullet ? (
                            <div key={lineIdx} className="flex items-start gap-2.5">
                              <span className="mt-0.5 font-mono text-xs font-bold text-brand-500 dark:text-cyan-400">
                                &gt;
                              </span>
                              <span>{clean}</span>
                            </div>
                          ) : (
                            <p key={lineIdx}>{clean}</p>
                          );
                        })}
                      </div>
                    )}
                  </motion.div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
