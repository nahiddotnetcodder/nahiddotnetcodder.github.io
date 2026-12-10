import { useState } from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { FileUploader } from '../components/ui/FileUploader';
import { SocialIcon } from '../components/ui/SocialIcon';
import { getNextId, moveArrayItem } from '../utils/validation';

const PLATFORM_OPTIONS = [
  'LinkedIn',
  'GitHub',
  'Email',
  'Website',
  'Twitter',
  'Facebook',
  'YouTube',
  'Telegram',
  'Phone',
];

export function ProfileManager({ personalInfo, socialLinks = [], onUpdatePersonal, onUpdateSocials, onNotify }) {
  const [newSocial, setNewSocial] = useState({ platform: 'LinkedIn', label: 'LinkedIn', url: '' });

  function updateField(field, value) {
    onUpdatePersonal({ ...personalInfo, [field]: value });
  }

  function handleAddSocial(e) {
    e.preventDefault();
    if (!newSocial.url.trim()) {
      onNotify?.('Please enter a valid URL for the social link.', 'error');
      return;
    }
    const item = {
      id: getNextId(socialLinks),
      platform: newSocial.platform.trim() || 'Website',
      label: newSocial.label.trim() || newSocial.platform.trim() || 'Link',
      url: newSocial.url.trim(),
    };
    onUpdateSocials([...socialLinks, item]);
    setNewSocial({ platform: 'GitHub', label: 'GitHub', url: '' });
  }

  function updateSocial(id, field, value) {
    onUpdateSocials(socialLinks.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
  }

  function removeSocial(id) {
    onUpdateSocials(socialLinks.filter((s) => s.id !== id));
  }

  return (
    <div className="space-y-8">
      {/* Core Identity */}
      <section className="card-surface p-6">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Personal Information
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Displayed across the Hero, About Me, Contact, and Footer sections.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Full Name *
            </label>
            <input
              type="text"
              value={personalInfo.name || ''}
              onChange={(e) => updateField('name', e.target.value)}
              placeholder="Your Name"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Professional Designation *
            </label>
            <input
              type="text"
              value={personalInfo.designation || ''}
              onChange={(e) => updateField('designation', e.target.value)}
              placeholder="IT Executive"
              className="input-field"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Hero Tagline
            </label>
            <input
              type="text"
              value={personalInfo.tagline || ''}
              onChange={(e) => updateField('tagline', e.target.value)}
              placeholder="Short one-line value proposition for recruiters and leadership."
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Availability Badge
            </label>
            <input
              type="text"
              value={personalInfo.availability || ''}
              onChange={(e) => updateField('availability', e.target.value)}
              placeholder="Open to Enterprise IT Opportunities"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Location
            </label>
            <input
              type="text"
              value={personalInfo.location || ''}
              onChange={(e) => updateField('location', e.target.value)}
              placeholder="Dhaka, Bangladesh"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Email Address
            </label>
            <input
              type="email"
              value={personalInfo.email || ''}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="your@email.com"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Phone Number
            </label>
            <input
              type="tel"
              value={personalInfo.phone || ''}
              onChange={(e) => updateField('phone', e.target.value)}
              placeholder="+880 1700-000000"
              className="input-field"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              About Me (Supports multiple paragraphs)
            </label>
            <textarea
              rows={5}
              value={personalInfo.about || ''}
              onChange={(e) => updateField('about', e.target.value)}
              placeholder="Write your professional introduction and key achievements..."
              className="input-field resize-y"
            />
          </div>
        </div>
      </section>

      {/* Media Uploads: Profile Photo & Resume */}
      <section className="card-surface space-y-5 p-6">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Profile Picture & Resume (CV)
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Files are stored under <code className="font-mono">public/uploads/profile/</code> and{' '}
            <code className="font-mono">public/uploads/resume/</code>. Remember to click{' '}
            <strong>Save to db.json</strong> after uploading.
          </p>
        </div>

        <FileUploader
          label="Profile Picture"
          category="profile"
          kind="image"
          value={personalInfo.profileImage || ''}
          onChange={(path) => updateField('profileImage', path)}
          onNotify={onNotify}
        />

        <FileUploader
          label="CV / Resume (PDF)"
          category="resume"
          kind="resume"
          value={personalInfo.resume || ''}
          onChange={(path) => updateField('resume', path)}
          onNotify={onNotify}
        />
      </section>

      {/* Social Media Links */}
      <section className="card-surface p-6">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Social Media & Profile Links
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Add LinkedIn, GitHub, email (<code className="font-mono">mailto:...</code>), or personal website links.
        </p>

        {/* Existing links */}
        <div className="mt-5 space-y-3">
          {socialLinks.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500 dark:border-slate-700">
              No social links added yet.
            </p>
          ) : (
            socialLinks.map((link, index) => (
              <div
                key={link.id}
                className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-950/60"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-slate-700 shadow-sm dark:bg-slate-900 dark:text-slate-200">
                  <SocialIcon platform={link.platform} className="h-4 w-4" />
                </span>

                <div className="grid flex-1 gap-2.5 sm:grid-cols-3">
                  <select
                    value={link.platform}
                    onChange={(e) => updateSocial(link.id, 'platform', e.target.value)}
                    className="input-field py-2 text-xs"
                  >
                    {PLATFORM_OPTIONS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={link.label || ''}
                    onChange={(e) => updateSocial(link.id, 'label', e.target.value)}
                    placeholder="Display Label"
                    className="input-field py-2 text-xs"
                  />
                  <input
                    type="text"
                    value={link.url || ''}
                    onChange={(e) => updateSocial(link.id, 'url', e.target.value)}
                    placeholder="https://..."
                    className="input-field py-2 text-xs"
                  />
                </div>

                <div className="flex items-center justify-end gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => onUpdateSocials(moveArrayItem(socialLinks, index, index - 1))}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 disabled:opacity-30 dark:hover:bg-slate-800"
                    title="Move up"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={index === socialLinks.length - 1}
                    onClick={() => onUpdateSocials(moveArrayItem(socialLinks, index, index + 1))}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 disabled:opacity-30 dark:hover:bg-slate-800"
                    title="Move down"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSocial(link.id)}
                    className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-100 dark:text-rose-400 dark:hover:bg-rose-500/15"
                    title="Remove link"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Add new link */}
        <form
          onSubmit={handleAddSocial}
          className="mt-5 grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-12 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="sm:col-span-3">
            <select
              value={newSocial.platform}
              onChange={(e) =>
                setNewSocial((s) => ({
                  ...s,
                  platform: e.target.value,
                  label: e.target.value,
                }))
              }
              className="input-field py-2 text-xs"
            >
              {PLATFORM_OPTIONS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-3">
            <input
              type="text"
              value={newSocial.label}
              onChange={(e) => setNewSocial((s) => ({ ...s, label: e.target.value }))}
              placeholder="Label"
              className="input-field py-2 text-xs"
            />
          </div>
          <div className="sm:col-span-4">
            <input
              type="text"
              value={newSocial.url}
              onChange={(e) => setNewSocial((s) => ({ ...s, url: e.target.value }))}
              placeholder="https://linkedin.com/in/username"
              className="input-field py-2 text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className="btn-primary w-full justify-center py-2 text-xs">
              <Plus className="h-4 w-4" />
              Add
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
