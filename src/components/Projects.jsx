import { useState } from 'react';
import { ExternalLink, Github, FolderGit2, Star, Eye } from 'lucide-react';
import { SectionHeading } from './ui/SectionHeading';
import { Modal } from './ui/Modal';
import { resolveAssetUrl } from '../services/githubService';

export function Projects({ projects = [] }) {
  const [selectedProject, setSelectedProject] = useState(null);

  return (
    <section
      id="projects"
      className="section-padding border-t border-slate-200/70 bg-white/70 dark:border-slate-800/70 dark:bg-slate-900/30"
    >
      <div className="container-wide">
        <SectionHeading
          eyebrow="Portfolio"
          title="Selected Projects & Initiatives"
          subtitle="Infrastructure rollouts, automation solutions, and technical deliverables."
        />

        {projects.length === 0 ? (
          <div className="card-surface p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No projects published yet. Add projects from the Admin Panel.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => {
              const thumb = resolveAssetUrl(project.image);
              const tags = Array.isArray(project.tags) ? project.tags : [];

              return (
                <article
                  key={project.id || project.title}
                  className="card-surface group flex flex-col overflow-hidden hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg dark:hover:border-brand-500/40"
                >
                  {/* Thumbnail */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-brand-900">
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={project.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center p-6 text-slate-300">
                        <FolderGit2 className="h-10 w-10 text-brand-400/80" />
                        <span className="mt-2 font-mono text-xs uppercase tracking-widest text-slate-400">
                          Project Showcase
                        </span>
                      </div>
                    )}

                    {project.featured && (
                      <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-500/95 px-2.5 py-1 text-[11px] font-bold text-slate-950 shadow">
                        <Star className="h-3 w-3 fill-current" />
                        Featured
                      </span>
                    )}
                  </div>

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
                            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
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
                        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Details
                      </button>

                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-brand-50 px-2.5 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-100 dark:bg-brand-500/15 dark:text-brand-300 dark:hover:bg-brand-500/25"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Live
                        </a>
                      )}

                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <Github className="h-3.5 w-3.5" />
                          Code
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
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
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 font-mono text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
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
