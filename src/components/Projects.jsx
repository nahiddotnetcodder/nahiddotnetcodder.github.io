import { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { ExternalLink, Github, Terminal, Star, Eye } from 'lucide-react';
import { SectionHeading } from './ui/SectionHeading';
import { Modal } from './ui/Modal';
import { resolveAssetUrl } from '../services/githubService';
import { Reveal, LUXURY_EASE } from './motion/Reveal';

function isDotNetProject(project) {
  const tags = (project.tags || []).map((t) => String(t).toLowerCase());
  const text = `${project.title || ''} ${project.description || ''} ${tags.join(' ')}`.toLowerCase();
  return (
    text.includes('asp.net') ||
    text.includes('c#') ||
    text.includes('winform') ||
    text.includes('mssql') ||
    text.includes('dapper') ||
    text.includes('.net')
  );
}

export function Projects({ projects = [] }) {
  const [selectedProject, setSelectedProject] = useState(null);
  const [filter, setFilter] = useState('All');
  const sectionRef = useRef(null);

  // Scroll-scrubbed horizontal kinetic ribbon (Savoy horizontal wipe inspiration)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const ribbonX = useTransform(scrollYProgress, [0, 1], ['8%', '-22%']);

  const filters = useMemo(() => {
    const opts = ['All'];
    if (projects.some((p) => p.featured)) opts.push('Featured');
    if (projects.some((p) => isDotNetProject(p))) opts.push('Enterprise .NET');
    if (projects.some((p) => Boolean(p.liveUrl))) opts.push('Live Web');
    return opts;
  }, [projects]);

  const filtered = useMemo(() => {
    if (filter === 'All') return projects;
    if (filter === 'Featured') return projects.filter((p) => p.featured);
    if (filter === 'Enterprise .NET') return projects.filter((p) => isDotNetProject(p));
    if (filter === 'Live Web') return projects.filter((p) => Boolean(p.liveUrl));
    return projects;
  }, [projects, filter]);

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="section-padding overflow-hidden border-t border-slate-200/70 bg-white/70 dark:border-slate-800/80 dark:bg-slate-900/25"
    >
      {/* Kinetic Scroll-Scrubbed Tech Ribbon */}
      <div
        aria-hidden="true"
        className="mb-12 overflow-hidden border-y border-slate-200/70 bg-slate-50/70 py-3 dark:border-slate-800/70 dark:bg-[#090e1c]"
      >
        <motion.div
          style={{ x: ribbonX }}
          className="flex w-max items-center gap-8 whitespace-nowrap font-mono text-xs font-semibold uppercase tracking-[0.25em] text-slate-400 dark:text-slate-500"
        >
          {[
            'VAT Management',
            'ASP.NET Core 6.0',
            'Hotel ERP',
            'Restaurant POS',
            'MSSQL Server',
            'Dapper & LINQ',
            'CQRS & Repository',
            'RDLC & Crystal Reports',
            'Angular & TypeScript',
            'WinForms 4.8',
          ].map((label) => (
            <span key={label} className="inline-flex items-center gap-4">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-500 dark:bg-cyan-400" />
              {label}
            </span>
          ))}
        </motion.div>
      </div>

      <div className="container-wide">
        <Reveal>
          <SectionHeading
            index="04."
            eyebrow="Projects.sln"
            title="Production Systems & Projects"
            subtitle="Enterprise ASP.NET Core / Framework software, desktop POS solutions, and live web applications."
          />
        </Reveal>

        {projects.length === 0 ? (
          <div className="card-surface p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No projects published yet. Add projects from the Admin Panel.
          </div>
        ) : (
          <>
            {/* Interactive project filter pills */}
            {filters.length > 1 && (
              <Reveal delay={0.05} className="mb-8 flex flex-wrap gap-2">
                {filters.map((tab) => {
                  const active = filter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setFilter(tab)}
                      className={`relative rounded-xl px-4 py-2 font-mono text-xs font-semibold transition ${
                        active
                          ? 'text-white'
                          : 'border border-slate-200 bg-white text-slate-600 hover:border-brand-300 hover:text-brand-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-brand-500/50'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="project-filter-pill"
                          transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                          className="absolute inset-0 -z-0 rounded-xl bg-brand-600 shadow-sm shadow-brand-600/30 dark:bg-brand-500"
                        />
                      )}
                      <span className="relative z-10">{tab}</span>
                    </button>
                  );
                })}
              </Reveal>
            )}

            <motion.div layout className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {filtered.map((project, idx) => {
                  const thumb = resolveAssetUrl(project.image);
                  const tags = Array.isArray(project.tags) ? project.tags : [];
                  const dotNet = isDotNetProject(project);
                  const fileExt = dotNet ? '.cs' : '.html';
                  const slug =
                    String(project.title || `project-${idx + 1}`)
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, '-')
                      .replace(/^-|-$/g, '')
                      .slice(0, 24) + fileExt;

                  return (
                    <motion.article
                      layout
                      key={project.id || project.title}
                      initial={{ opacity: 0, y: 36, scale: 0.94, rotate: idx % 2 === 0 ? -1.2 : 1.2 }}
                      animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                      exit={{ opacity: 0, scale: 0.9, y: -16 }}
                      transition={{
                        duration: 0.55,
                        delay: Math.min(idx * 0.05, 0.25),
                        ease: LUXURY_EASE,
                      }}
                      whileHover={{ y: -8, scale: 1.012 }}
                      className="card-surface group flex flex-col overflow-hidden hover:border-brand-400 hover:shadow-2xl hover:shadow-brand-500/15 dark:hover:border-brand-500/50"
                    >
                      {/* IDE-style top bar */}
                      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100/80 px-3.5 py-2 dark:border-slate-800 dark:bg-[#0d1322]">
                        <div className="flex items-center gap-1.5">
                          <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                          <span className="ml-1.5 truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            {slug}
                          </span>
                        </div>
                        {project.featured && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-700 dark:text-amber-300">
                            <Star className="h-2.5 w-2.5 fill-current" />
                            Featured
                          </span>
                        )}
                      </div>

                      {/* Thumbnail or coding showcase header */}
                      {thumb ? (
                        <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-900">
                          <img
                            src={thumb}
                            alt={project.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                          />
                        </div>
                      ) : (
                        <div className="relative flex aspect-[16/8] w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0e1528] via-[#17183b] to-[#0f172a] p-5 text-slate-200">
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-brand-500/30 bg-brand-500/15 px-2.5 py-1 font-mono text-[10px] font-semibold text-brand-300">
                              <Terminal className="h-3 w-3" />
                              {dotNet ? 'Enterprise .NET' : 'Web Frontend'}
                            </span>
                            {project.liveUrl && (
                              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-400">
                                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                                Live
                              </span>
                            )}
                          </div>
                          <p className="font-mono text-xs text-slate-400 transition-transform duration-300 group-hover:translate-x-1">
                            <span className="text-brand-400">class</span>{' '}
                            <span className="text-cyan-300">
                              {String(project.title || 'Project')
                                .replace(/[^A-Za-z0-9]/g, '')
                                .slice(0, 26)}
                            </span>{' '}
                            <span className="text-slate-500">{'{ /* Production */ }'}</span>
                          </p>
                        </div>
                      )}

                      {/* Body */}
                      <div className="flex flex-1 flex-col p-6">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                          {project.title}
                        </h3>
                        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                          {project.description}
                        </p>

                        {tags.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-1.5">
                            {tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700 dark:border-slate-700/80 dark:bg-slate-800/80 dark:text-cyan-300/90"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Links */}
                        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-200/80 pt-4 dark:border-slate-800">
                          <button
                            type="button"
                            onClick={() => setSelectedProject(project)}
                            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-mono text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Details
                          </button>

                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-50 px-2.5 py-1.5 font-mono text-xs font-semibold text-brand-700 transition hover:bg-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:hover:bg-brand-500/25"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              Live Demo
                            </a>
                          )}

                          {project.githubUrl && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 font-mono text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                              <Github className="h-3.5 w-3.5" />
                              Code
                            </a>
                          )}
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          </>
        )}
      </div>

      {/* Project Detail Modal */}
      <Modal
        open={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
        title={selectedProject?.title}
      >
        {selectedProject && (
          <div className="space-y-5">
            {selectedProject.image && (
              <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <img
                  src={resolveAssetUrl(selectedProject.image)}
                  alt={selectedProject.title}
                  className="max-h-80 w-full object-cover"
                />
              </div>
            )}

            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {selectedProject.description}
            </p>

            {selectedProject.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {selectedProject.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-cyan-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {(selectedProject.liveUrl || selectedProject.githubUrl) && (
              <div className="flex flex-wrap gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                {selectedProject.liveUrl && (
                  <a
                    href={selectedProject.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Visit Live Project
                  </a>
                )}
                {selectedProject.githubUrl && (
                  <a
                    href={selectedProject.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary"
                  >
                    <Github className="h-4 w-4" />
                    View Repository
                  </a>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>
    </section>
  );
}
