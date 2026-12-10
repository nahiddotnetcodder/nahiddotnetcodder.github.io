import { useState } from 'react';
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Check, X } from 'lucide-react';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { getNextId, moveArrayItem } from '../utils/validation';

const EMPTY_FORM = {
  company: '',
  position: '',
  location: '',
  startDate: '',
  endDate: '',
  isPresent: false,
  description: '',
};

export function ExperienceManager({ experience = [], onChange, onNotify }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.company.trim() || !form.position.trim()) {
      onNotify?.('Company name and job position are required.', 'error');
      return;
    }

    const record = {
      company: form.company.trim(),
      position: form.position.trim(),
      location: form.location.trim(),
      startDate: form.startDate.trim(),
      endDate: form.isPresent ? 'Present' : form.endDate.trim() || 'Present',
      description: form.description.trim(),
    };

    if (editingId !== null) {
      onChange(experience.map((item) => (item.id === editingId ? { ...item, ...record } : item)));
      setEditingId(null);
      onNotify?.(`Updated experience at "${record.company}".`, 'success');
    } else {
      onChange([{ id: getNextId(experience), ...record }, ...experience]);
      onNotify?.(`Added experience at "${record.company}".`, 'success');
    }
    setForm(EMPTY_FORM);
  }

  function startEdit(item) {
    const isPresent = String(item.endDate || '').trim().toLowerCase() === 'present';
    setEditingId(item.id);
    setForm({
      company: item.company || '',
      position: item.position || '',
      location: item.location || '',
      startDate: item.startDate || '',
      endDate: isPresent ? '' : item.endDate || '',
      isPresent,
      description: item.description || '',
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    onChange(experience.filter((item) => item.id !== deleteTarget.id));
    if (editingId === deleteTarget.id) cancelEdit();
    onNotify?.(`Removed "${deleteTarget.position}" at ${deleteTarget.company}.`, 'info');
    setDeleteTarget(null);
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="card-surface p-6">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          {editingId !== null ? 'Edit Work Experience' : 'Add Work Experience'}
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Job Designation / Position *
            </label>
            <input
              type="text"
              required
              value={form.position}
              onChange={(e) => setForm((f) => ({ ...f, position: e.target.value }))}
              placeholder="IT Executive"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Company Name *
            </label>
            <input
              type="text"
              required
              value={form.company}
              onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
              placeholder="Acme Enterprise Ltd."
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Location
            </label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
              placeholder="Dhaka, Bangladesh"
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Start Date *
              </label>
              <input
                type="text"
                required
                value={form.startDate}
                onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
                placeholder="2024 or Jan 2024"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                End Date
              </label>
              <input
                type="text"
                disabled={form.isPresent}
                value={form.isPresent ? 'Present' : form.endDate}
                onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
                placeholder="2026"
                className="input-field disabled:opacity-60"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={form.isPresent}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    isPresent: e.target.checked,
                    endDate: e.target.checked ? 'Present' : '',
                  }))
                }
                className="h-4 w-4 rounded border-slate-300 accent-brand-600"
              />
              Mark as current employment (Present)
            </label>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Responsibilities & Achievements (Start lines with • or - for bullet points)
            </label>
            <textarea
              rows={5}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="• Managed enterprise LAN/WAN infrastructure..."
              className="input-field resize-y"
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <button type="submit" className="btn-primary">
            {editingId !== null ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {editingId !== null ? 'Update Experience' : 'Add Experience'}
          </button>
          {editingId !== null && (
            <button type="button" onClick={cancelEdit} className="btn-secondary">
              <X className="h-4 w-4" />
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="card-surface overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Experience Timeline ({experience.length})
          </h3>
        </div>

        {experience.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No work experience records yet.
          </p>
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {experience.map((item, index) => (
              <li key={item.id} className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {item.position}
                    </h4>
                    <span className="text-xs font-semibold text-brand-700 dark:text-brand-400">
                      @ {item.company}
                    </span>
                    <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {item.startDate} — {item.endDate || 'Present'}
                    </span>
                  </div>
                  {item.description && (
                    <p className="mt-1.5 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => onChange(moveArrayItem(experience, index, index - 1))}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                    title="Move up"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={index === experience.length - 1}
                    onClick={() => onChange(moveArrayItem(experience, index, index + 1))}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                    title="Move down"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-brand-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    title="Edit"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/15"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Experience Record"
        message={`Delete "${deleteTarget?.position}" at ${deleteTarget?.company}?`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
