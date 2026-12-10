import { useState } from 'react';
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Check, X } from 'lucide-react';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { getNextId, moveArrayItem } from '../utils/validation';

const EMPTY_FORM = {
  institution: '',
  degree: '',
  field: '',
  startDate: '',
  endDate: '',
  grade: '',
  description: '',
};

export function EducationManager({ education = [], onChange, onNotify }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.institution.trim() || !form.degree.trim()) {
      onNotify?.('Institution and degree are required.', 'error');
      return;
    }

    const record = {
      institution: form.institution.trim(),
      degree: form.degree.trim(),
      field: form.field.trim(),
      startDate: form.startDate.trim(),
      endDate: form.endDate.trim(),
      grade: form.grade.trim(),
      description: form.description.trim(),
    };

    if (editingId !== null) {
      onChange(education.map((ed) => (ed.id === editingId ? { ...ed, ...record } : ed)));
      setEditingId(null);
      onNotify?.(`Updated education record at "${record.institution}".`, 'success');
    } else {
      onChange([{ id: getNextId(education), ...record }, ...education]);
      onNotify?.(`Added education record at "${record.institution}".`, 'success');
    }
    setForm(EMPTY_FORM);
  }

  function startEdit(item) {
    setEditingId(item.id);
    setForm({
      institution: item.institution || '',
      degree: item.degree || '',
      field: item.field || '',
      startDate: item.startDate || '',
      endDate: item.endDate || '',
      grade: item.grade || '',
      description: item.description || '',
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    onChange(education.filter((ed) => ed.id !== deleteTarget.id));
    if (editingId === deleteTarget.id) cancelEdit();
    onNotify?.(`Removed "${deleteTarget.degree}" at ${deleteTarget.institution}.`, 'info');
    setDeleteTarget(null);
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="card-surface p-6">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          {editingId !== null ? 'Edit Education' : 'Add Education Qualification'}
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Institution Name *
            </label>
            <input
              type="text"
              required
              value={form.institution}
              onChange={(e) => setForm((f) => ({ ...f, institution: e.target.value }))}
              placeholder="University Name"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Degree *
            </label>
            <input
              type="text"
              required
              value={form.degree}
              onChange={(e) => setForm((f) => ({ ...f, degree: e.target.value }))}
              placeholder="Bachelor of Science (B.Sc.)"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Field of Study
            </label>
            <input
              type="text"
              value={form.field}
              onChange={(e) => setForm((f) => ({ ...f, field: e.target.value }))}
              placeholder="Computer Science & Engineering"
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Start Year
              </label>
              <input
                type="text"
                value={form.startDate}
                onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
                placeholder="2018"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                End Year
              </label>
              <input
                type="text"
                value={form.endDate}
                onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
                placeholder="2022"
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Grade / CGPA / Honors
            </label>
            <input
              type="text"
              value={form.grade}
              onChange={(e) => setForm((f) => ({ ...f, grade: e.target.value }))}
              placeholder="CGPA 3.75 / 4.00"
              className="input-field"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Description / Highlights
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Key coursework, thesis, or academic honors..."
              className="input-field resize-y"
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <button type="submit" className="btn-primary">
            {editingId !== null ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {editingId !== null ? 'Update Education' : 'Add Education'}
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
            Education Records ({education.length})
          </h3>
        </div>

        {education.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No education entries yet.
          </p>
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {education.map((edu, index) => (
              <li
                key={edu.id}
                className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {edu.degree}
                      {edu.field ? ` in ${edu.field}` : ''}
                    </h4>
                    {(edu.startDate || edu.endDate) && (
                      <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {[edu.startDate, edu.endDate].filter(Boolean).join(' — ')}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs font-semibold text-brand-700 dark:text-brand-400">
                    {edu.institution}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => onChange(moveArrayItem(education, index, index - 1))}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                    title="Move up"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={index === education.length - 1}
                    onClick={() => onChange(moveArrayItem(education, index, index + 1))}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                    title="Move down"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(edu)}
                    className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-brand-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    title="Edit"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(edu)}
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
        title="Delete Education Entry"
        message={`Remove "${deleteTarget?.degree}" from ${deleteTarget?.institution}?`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
