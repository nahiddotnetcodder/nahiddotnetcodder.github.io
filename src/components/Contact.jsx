import { useState } from 'react';
import { Mail, Phone, MapPin, Copy, Check, Send } from 'lucide-react';
import { SectionHeading } from './ui/SectionHeading';
import { SocialIcon } from './ui/SocialIcon';

export function Contact({ data }) {
  const info = data?.personalInfo || {};
  const socialLinks = data?.socialLinks || [];
  const [copiedField, setCopiedField] = useState('');
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [statusMessage, setStatusMessage] = useState('');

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

  return (
    <section id="contact" className="section-padding border-t border-slate-200/70 dark:border-slate-800/70">
      <div className="container-wide">
        <SectionHeading
          index="07."
          eyebrow="ContactController.cs"
          title="Get in Touch"
          subtitle="Open to discussing ASP.NET Core engineering roles, enterprise software architecture, and freelance projects."
        />

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Direct contact cards */}
          <div className="space-y-4 lg:col-span-5">
            {info.email && (
              <div className="card-surface flex items-center justify-between gap-4 p-5">
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                    <Mail className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Email
                    </p>
                    <a
                      href={`mailto:${info.email}`}
                      className="block truncate text-sm font-semibold text-slate-900 hover:text-brand-700 dark:text-white dark:hover:text-brand-400"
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
              </div>
            )}

            {info.phone && (
              <div className="card-surface flex items-center justify-between gap-4 p-5">
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                    <Phone className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Phone
                    </p>
                    <a
                      href={`tel:${info.phone}`}
                      className="block truncate text-sm font-semibold text-slate-900 hover:text-brand-700 dark:text-white dark:hover:text-brand-400"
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
              </div>
            )}

            {info.location && (
              <div className="card-surface flex items-center gap-3.5 p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Location
                  </p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {info.location}
                  </p>
                </div>
              </div>
            )}

            {socialLinks.length > 0 && (
              <div className="card-surface p-5">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Social & Profiles
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {socialLinks.map((link) => (
                    <a
                      key={link.id || link.url}
                      href={link.url}
                      target={link.url?.startsWith('mailto:') ? undefined : '_blank'}
                      rel={link.url?.startsWith('mailto:') ? undefined : 'noreferrer'}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-brand-300 hover:bg-white hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:border-brand-500/50"
                    >
                      <SocialIcon platform={link.platform || link.label} className="h-3.5 w-3.5" />
                      {link.label || link.platform}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Direct Message Composer */}
          <form onSubmit={handleSubmit} className="card-surface space-y-4 p-6 sm:p-8 lg:col-span-7">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Send a Message</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Compose an inquiry directly to {info.name || 'the portfolio owner'}.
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
                  placeholder="Jane Doe"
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
                  placeholder="jane@company.com"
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
                placeholder="Enterprise IT Opportunity / Project Inquiry"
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
                placeholder="Share a brief overview of your inquiry..."
                className="input-field resize-y"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button type="submit" className="btn-primary px-5 py-2.5">
                <Send className="h-4 w-4" />
                Compose Email
              </button>
              {statusMessage && (
                <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  {statusMessage}
                </p>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
