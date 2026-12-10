import { useState, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Mail, Phone, MapPin, Copy, Check, Send } from 'lucide-react';
import { SectionHeading } from './ui/SectionHeading';
import { SocialIcon } from './ui/SocialIcon';
import { Reveal } from './motion/Reveal';

export function Contact({ data }) {
  const info = data?.personalInfo || {};
  const socialLinks = data?.socialLinks || [];
  const [copiedField, setCopiedField] = useState('');
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [statusMessage, setStatusMessage] = useState('');

  // Savoy-inspired curved wave path typography synced to scroll
  const waveRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: waveRef,
    offset: ['start end', 'end start'],
  });
  const textOffset = useTransform(scrollYProgress, [0, 1], ['0%', '-14%']);

  async function copyValue(field, value) {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(''), 2000);
    } catch {
      // Clipboard API may be unavailable on non-HTTPS contexts
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!info.email) {
      setStatusMessage('Recipient email is not configured yet in Personal Info.');
      return;
    }
    const subject = encodeURIComponent(
      form.subject.trim() || `Portfolio Inquiry from ${form.name.trim() || 'Visitor'}`
    );
    const bodyLines = [
      form.message.trim(),
      '',
      '---',
      `From: ${form.name.trim() || 'Website Visitor'}`,
      form.email.trim() ? `Reply-To: ${form.email.trim()}` : '',
    ].filter(Boolean);
    const body = encodeURIComponent(bodyLines.join('\n'));
    window.location.href = `mailto:${info.email}?subject=${subject}&body=${body}`;
    setStatusMessage('Opening your default email client with the composed message.');
  }

  const firstName = (info.name || 'Nahid').split(' ')[0];

  return (
    <section
      id="contact"
      ref={waveRef}
      className="relative overflow-hidden border-t border-slate-200/70 pb-20 pt-8 sm:pb-24 dark:border-slate-800/80"
    >
      {/* Savoy-inspired Curved Path Typography along Organic Wave */}
      <div aria-hidden="true" className="pointer-events-none mb-8 w-full overflow-hidden">
        <svg viewBox="0 0 1440 120" fill="none" className="h-16 w-full sm:h-24">
          <defs>
            <path
              id="contact-wave-text-path"
              d="M -80 78 Q 360 12 720 68 T 1560 68"
            />
          </defs>
          <path
            d="M 0 88 Q 360 22 720 78 T 1440 78"
            className="stroke-brand-500/20 dark:stroke-brand-400/20"
            strokeWidth="1.5"
          />
          <motion.g style={{ x: textOffset }}>
            <text className="fill-brand-600/75 font-mono text-[16px] font-semibold uppercase tracking-[0.22em] dark:fill-cyan-300/70">
              <textPath href="#contact-wave-text-path" startOffset="4%">
                SAY HEY TO {firstName.toUpperCase()} • LET&apos;S BUILD WITH ASP.NET CORE • OPEN TO ENTERPRISE SOFTWARE ROLES • SAY HEY TO {firstName.toUpperCase()} •
              </textPath>
            </text>
          </motion.g>
        </svg>
      </div>

      <div className="container-wide">
        <Reveal>
          <SectionHeading
            index="07."
            eyebrow="ContactController.cs"
            title="Get in Touch"
            subtitle="Open to discussing ASP.NET Core engineering roles, enterprise software architecture, and freelance projects."
          />
        </Reveal>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Direct contact cards */}
          <Reveal delay={0.05} className="space-y-4 lg:col-span-5">
            {info.email && (
              <motion.div
                whileHover={{ y: -3 }}
                className="card-surface flex items-center justify-between gap-4 p-5 hover:border-brand-400 dark:hover:border-brand-500/50"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                    <Mail className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Email
                    </p>
                    <a
                      href={`mailto:${info.email}`}
                      className="block truncate text-sm font-semibold text-slate-900 hover:text-brand-700 dark:text-white dark:hover:text-cyan-400"
                    >
                      {info.email}
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => copyValue('email', info.email)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                  title="Copy email"
                  aria-label="Copy email address"
                >
                  {copiedField === 'email' ? (
                    <Check className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </motion.div>
            )}

            {info.phone && (
              <motion.div
                whileHover={{ y: -3 }}
                className="card-surface flex items-center justify-between gap-4 p-5 hover:border-brand-400 dark:hover:border-brand-500/50"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                    <Phone className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Phone
                    </p>
                    <a
                      href={`tel:${info.phone}`}
                      className="block truncate font-mono text-sm font-semibold text-slate-900 hover:text-brand-700 dark:text-white dark:hover:text-cyan-400"
                    >
                      {info.phone}
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => copyValue('phone', info.phone)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                  title="Copy phone"
                  aria-label="Copy phone number"
                >
                  {copiedField === 'phone' ? (
                    <Check className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </motion.div>
            )}

            {info.location && (
              <motion.div
                whileHover={{ y: -3 }}
                className="card-surface flex items-center gap-3.5 p-5 hover:border-brand-400 dark:hover:border-brand-500/50"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-mono text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Location
                  </p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {info.location}
                  </p>
                </div>
              </motion.div>
            )}

            {socialLinks.length > 0 && (
              <div className="card-surface p-5">
                <p className="font-mono text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Social &amp; Profiles
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {socialLinks.map((link) => (
                    <motion.a
                      key={link.id || link.url}
                      whileHover={{ y: -2 }}
                      href={link.url}
                      target={
                        link.url?.startsWith('mailto:') || link.url?.startsWith('tel:')
                          ? undefined
                          : '_blank'
                      }
                      rel={
                        link.url?.startsWith('mailto:') || link.url?.startsWith('tel:')
                          ? undefined
                          : 'noreferrer'
                      }
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs font-semibold text-slate-700 transition hover:border-brand-300 hover:bg-white hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:border-brand-500/50"
                    >
                      <SocialIcon platform={link.platform || link.label} className="h-3.5 w-3.5" />
                      {link.label || link.platform}
                    </motion.a>
                  ))}
                </div>
              </div>
            )}
          </Reveal>

          {/* Direct Message Composer */}
          <Reveal delay={0.12} className="lg:col-span-7">
            <form onSubmit={handleSubmit} className="card-surface space-y-4 p-6 sm:p-8">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Send a Message</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Compose an inquiry directly to {info.name || 'Nahid Hasan'}.
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="Recruiter / Client Name"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Your Email
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    placeholder="you@company.com"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                  placeholder="ASP.NET Core Role / Enterprise Project Inquiry"
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Message
                </label>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  placeholder="Share a brief overview of your project or role..."
                  className="input-field resize-y"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="group inline-flex items-center gap-3 rounded-full border border-brand-500/60 bg-brand-600 p-1.5 pr-5 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-400"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 transition-transform duration-300 group-hover:translate-x-0.5">
                    <Send className="h-3.5 w-3.5" />
                  </span>
                  <span>Compose Email</span>
                </motion.button>
                {statusMessage && (
                  <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    {statusMessage}
                  </p>
                )}
              </div>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
