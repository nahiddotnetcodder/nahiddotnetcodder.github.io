import { Mail, Phone, MapPin, Briefcase, FileText } from 'lucide-react';
import { SectionHeading } from './ui/SectionHeading';
import { resolveAssetUrl } from '../services/githubService';

export function About({ data }) {
  const info = data?.personalInfo || {};
  const resumeUrl = resolveAssetUrl(info.resume);
  const paragraphs = String(info.about || '')
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <section id="about" className="section-padding">
      <div className="container-wide">
        <SectionHeading
          eyebrow="About Me"
          title="Executive Profile & Background"
          subtitle="A concise look at my professional focus, operating philosophy, and direct contact details."
        />

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Narrative */}
          <div className="card-surface p-7 sm:p-8 lg:col-span-7">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Professional Summary
            </h3>
            <div className="mt-4 space-y-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {paragraphs.length > 0 ? (
                paragraphs.map((text, idx) => <p key={idx}>{text}</p>)
              ) : (
                <p>Add your professional introduction in the Admin Panel under Profile Settings.</p>
              )}
            </div>
          </div>

          {/* Key facts card */}
          <div className="card-surface flex flex-col justify-between p-7 sm:p-8 lg:col-span-5">
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Quick Details</h3>

              <dl className="divide-y divide-slate-200/80 text-sm dark:divide-slate-800">
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="flex items-center gap-2 font-medium text-slate-500 dark:text-slate-400">
                    <Briefcase className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                    Role
                  </dt>
                  <dd className="text-right font-semibold text-slate-900 dark:text-slate-100">
                    {info.designation || '—'}
                  </dd>
                </div>

                {info.location && (
                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="flex items-center gap-2 font-medium text-slate-500 dark:text-slate-400">
                      <MapPin className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                      Location
                    </dt>
                    <dd className="text-right font-semibold text-slate-900 dark:text-slate-100">
                      {info.location}
                    </dd>
                  </div>
                )}

                {info.email && (
                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="flex items-center gap-2 font-medium text-slate-500 dark:text-slate-400">
                      <Mail className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                      Email
                    </dt>
                    <dd className="truncate text-right font-semibold text-brand-700 dark:text-brand-400">
                      <a href={`mailto:${info.email}`} className="hover:underline">
                        {info.email}
                      </a>
                    </dd>
                  </div>
                )}

                {info.phone && (
                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="flex items-center gap-2 font-medium text-slate-500 dark:text-slate-400">
                      <Phone className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                      Phone
                    </dt>
                    <dd className="text-right font-semibold text-slate-900 dark:text-slate-100">
                      <a href={`tel:${info.phone}`} className="hover:underline">
                        {info.phone}
                      </a>
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            {resumeUrl && (
              <div className="mt-6 pt-2">
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary w-full justify-center"
                >
                  <FileText className="h-4 w-4" />
                  View / Download Resume (PDF)
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
