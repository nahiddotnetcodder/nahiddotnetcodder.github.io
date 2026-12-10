import { useState } from 'react';
import { motion } from 'framer-motion';
import { Award, ExternalLink, Calendar, BadgeCheck, ZoomIn } from 'lucide-react';
import { SectionHeading } from './ui/SectionHeading';
import { Modal } from './ui/Modal';
import { resolveAssetUrl } from '../services/githubService';
import { Reveal, StaggerContainer, StaggerItem } from './motion/Reveal';

export function Certifications({ certifications = [] }) {
  const [previewCert, setPreviewCert] = useState(null);

  return (
    <section
      id="certifications"
      className="section-padding border-t border-slate-200/70 bg-white/70 dark:border-slate-800/80 dark:bg-slate-900/25"
    >
      <div className="container-wide">
        <Reveal>
          <SectionHeading
            index="06."
            eyebrow="Certifications.json"
            title="Professional Training & Certifications"
            subtitle="Specialized .NET, C#, responsive web engineering, and nationally recognized credentials."
          />
        </Reveal>

        {certifications.length === 0 ? (
          <div className="card-surface p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No certifications listed yet. Add credentials from the Admin Panel.
          </div>
        ) : (
          <StaggerContainer className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" stagger={0.09}>
            {certifications.map((cert) => {
              const imgUrl = resolveAssetUrl(cert.image);
              return (
                <StaggerItem key={cert.id || cert.title}>
                  <motion.article
                    whileHover={{ y: -6, scale: 1.015 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                    className="card-surface flex h-full flex-col overflow-hidden hover:border-brand-400 hover:shadow-xl hover:shadow-brand-500/10 dark:hover:border-brand-500/50"
                  >
                    {imgUrl && (
                      <button
                        type="button"
                        onClick={() => setPreviewCert(cert)}
                        className="group relative aspect-[16/10] w-full overflow-hidden border-b border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-950"
                        aria-label={`View certificate image for ${cert.title}`}
                      >
                        <img
                          src={imgUrl}
                          alt={cert.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                        <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-lg bg-slate-900/80 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
                          <ZoomIn className="h-3.5 w-3.5" />
                          Inspect
                        </span>
                      </button>
                    )}

                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex items-start gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                          <Award className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-base font-bold leading-snug text-slate-900 dark:text-white">
                            {cert.title}
                          </h3>
                          <p className="mt-1 text-sm font-medium text-brand-700 dark:text-cyan-400">
                            {cert.issuer}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                        {cert.issueDate && (
                          <span className="inline-flex items-center gap-1.5 font-mono">
                            <Calendar className="h-3.5 w-3.5" />
                            Issued {cert.issueDate}
                            {cert.expiryDate ? ` · Exp ${cert.expiryDate}` : ''}
                          </span>
                        )}
                        {cert.credentialId && (
                          <span className="inline-flex items-center gap-1 font-mono">
                            <BadgeCheck className="h-3.5 w-3.5 text-emerald-500" />
                            ID: {cert.credentialId}
                          </span>
                        )}
                      </div>

                      {cert.credentialUrl && (
                        <div className="mt-5 border-t border-slate-200/80 pt-4 dark:border-slate-800">
                          <a
                            href={cert.credentialUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-brand-700 transition hover:underline dark:text-brand-400"
                          >
                            Verify Credential
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      )}
                    </div>
                  </motion.article>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        )}
      </div>

      {/* Certificate Image Lightbox */}
      <Modal
        open={Boolean(previewCert)}
        onClose={() => setPreviewCert(null)}
        title={previewCert?.title}
        subtitle={previewCert?.issuer}
        maxWidth="max-w-3xl"
      >
        {previewCert?.image && (
          <img
            src={resolveAssetUrl(previewCert.image)}
            alt={previewCert.title}
            className="w-full rounded-xl border border-slate-200 object-contain dark:border-slate-800"
          />
        )}
      </Modal>
    </section>
  );
}
