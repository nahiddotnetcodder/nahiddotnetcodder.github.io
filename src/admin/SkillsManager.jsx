import { useState } from 'react';
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Check, X } from 'lucide-react';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { getNextId, moveArrayItem } from '../utils/validation';

const DEFAULT_CATEGORIES = [
  'Infrastructure',
  'Enterprise IT',
  'Security',
  'Cloud & DevOps',
  'Automation',
  'Technical',
  'Management',
];

const EMPTY_FORM = { name: '', category: 'Technical', level: 80 };

export function SkillsManager({ skills = [], onChange, onNotify }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) {
      onNotify?.('Skill name is required.', 'error');
      return;
    }

    const normalized = {
      name: form.name.trim(),
      category: form.category.trim() || 'Technical',
      level: Math.max(0, Math.min(100, Number(form.level) || 0)),
    };

    if (editingId !== null) {
      onChange(skills.map((s) => (s.id === editingId ? { ...s, ...normalized } : s)));
      setEditingId(null);
      onNotify?.(`Updated skill "${normalized.name}".`, 'success');
    } else {
      onChange([...skills, { id: getNextId(skills), ...normalized }]);
      onNotify?.(`Added skill "${normalized.name}".`, 'success');
    }
    setForm(EMPTY_FORM);
  }

  function startEdit(skill) {
    setEditingId(skill.id);
    setForm({
      name: skill.name || '',
      category: skill.category || 'Technical',
      level: Number(skill.level) || 0,
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    onChange(skills.filter((s) => s.id !== deleteTarget.id));
    if (editingId === deleteTarget.id) cancelEdit();
    onNotify?.(`Deleted skill "${deleteTarget.name}".`, 'info');
    setDeleteTarget(null);
  }

  return (
    <div className="space-y-6">
      {/* Add / Edit Form */}
      <form onSubmit={handleSubmit} className="card-surface p-6">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          {editingId !== null ? 'Edit Skill' : 'Add New Skill'}
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Skill Name *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g., Networking, Linux Administration"
              className="input-field"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Category
            </label>
            <input
              type="text"
              list="skill-category-suggestions"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              placeholder="Technical"
              className="input-field"
            />
            <datalist id="skill-category-suggestions">
              {DEFAULT_CATEGORIES.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          <div className="sm:col-span-3">
            <label className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span>Proficiency</span>
              <span className="font-mono text-brand-600 dark:text-brand-400">{form.level}%</span>
            </label>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={form.level}
              onChange={(e) => setForm((f) => ({ ...f, level: Number(e.target.value) }))}
              className="mt-2.5 w-full accent-brand-600"
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <button type="submit" className="btn-primary">
            {editingId !== null ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {editingId !== null ? 'Update Skill' : 'Add Skill'}
          </button>
          {editingId !== null && (
            <button type="button" onClick={cancelEdit} className="btn-secondary">
              <X className="h-4 w-4" />
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Skills List */}
      <div className="card-surface overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Configured Skills ({skills.length})
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Use arrows to control public display order
          </span>
        </div>

        {skills.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No skills added yet. Use the form above to add your first skill.
          </p>
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {skills.map((skill, index) => (
              <li
                key={skill.id}
                className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      {skill.name}
                    </span>
                    <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {skill.category || 'Technical'}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <div className="h-1.5 max-w-xs flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-brand-600 dark:bg-brand-500"
                        style={{ width: `${skill.level}%` }}
                      />
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {skill.level}%
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => onChange(moveArrayItem(skills, index, index - 1))}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                    title="Move up"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={index === skills.length - 1}
                    onClick={() => onChange(moveArrayItem(skills, index, index + 1))}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                    title="Move down"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(skill)}
                    className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-brand-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    title="Edit skill"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(skill)}
                    className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/15"
                    title="Delete skill"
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
        title="Delete Skill"
        message={`Remove "${deleteTarget?.name}" from your portfolio? Remember to click "Save to db.json" to persist changes.`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
