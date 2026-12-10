import { useState } from 'react';
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Check, X, Star } from 'lucide-react';
import { FileUploader } from '../components/ui/FileUploader';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { resolveAssetUrl } from '../services/githubService';
import { getNextId, moveArrayItem } from '../utils/validation';

const EMPTY_FORM = {
  title: '',
  description: '',
  image: '',
  tagsInput: '',
  liveUrl: '',
  githubUrl: '',
  featured: false,
};

export function ProjectsManager({ projects = [], onChange, onNotify }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) {
      onNotify?.('Project title is required.', 'error');
      return;
    }

    const tags = form.tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const record = {
      title: form.title.trim(),
      description: form.description.trim(),
      image: form.image.trim(),
      tags,
      liveUrl: form.liveUrl.trim(),
      githubUrl: form.githubUrl.trim(),
      featured: Boolean(form.featured),
    };

    if (editingId !== null) {
      onChange(projects.map((p) => (p.id === editingId ? { ...p, ...record } : p)));
      setEditingId(null);
      onNotify?.(`Updated project "${record.title}".`, 'success');
    } else {
      onChange([{ id: getNextId(projects), ...record }, ...projects]);
      onNotify?.(`Added project "${record.title}".`, 'success');
    }
    setForm(EMPTY_FORM);
  }

  function startEdit(project) {
    setEditingId(project.id);
    setForm({
      title: project.title || '',
      description: project.description || '',
      image: project.image || '',
      tagsInput: Array.isArray(project.tags) ? project.tags.join(', ') : '',
      liveUrl: project.liveUrl || '',
      githubUrl: project.githubUrl || '',
      featured: Boolean(project.featured),
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    onChange(projects.filter((p) => p.id !== deleteTarget.id));
    if (editingId === deleteTarget.id) cancelEdit();
    onNotify?.(`Deleted project "${deleteTarget.title}".`, 'info');
    setDeleteTarget(null);
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="card-surface p-6">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          {editingId !== null ? 'Edit Project' : 'Add New Project'}
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Project Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Enterprise Network Automation"
              className="input-field"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Description
            </label>
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Describe the objective, architecture, and business outcome..."
              className="input-field resize-y"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Technology Tags (comma-separated)
            </label>
            <input
              type="text"
              value={form.tagsInput}
              onChange={(e) => setForm((f) => ({ ...f, tagsInput: e.target.value }))}
              placeholder="React, Cloudflare Workers, MikroTik, VLAN, PowerShell"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Live Project URL
            </label>
            <input
              type="url"
              value={form.liveUrl}
              onChange={(e) => setForm((f) => ({ ...f, liveUrl: e.target.value }))}
              placeholder="https://example.com"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              GitHub Repository URL
            </label>
            <input
              type="url"
              value={form.githubUrl}
              onChange={(e) => setForm((f) => ({ ...f, githubUrl: e.target.value }))}
              placeholder="https://github.com/username/repo"
              className="input-field"
            />
          </div>

          <div className="sm:col-span-2">
            <FileUploader
              label="Project Thumbnail Image"
              category="projects"
              kind="image"
              value={form.image}
              onChange={(path) => setForm((f) => ({ ...f, image: path }))}
              onNotify={onNotify}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
                className="h-4 w-4 rounded border-slate-300 accent-brand-600"
              />
              Mark as Featured Project
            </label>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <button type="submit" className="btn-primary">
            {editingId !== null ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {editingId !== null ? 'Update Project' : 'Add Project'}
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
            Projects ({projects.length})
          </h3>
        </div>

        {projects.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No projects added yet.
          </p>
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {projects.map((project, index) => (
              <li
                key={project.id}
                className="flex flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 flex-1 items-start gap-4">
                  {project.image && (
                    <img
                      src={resolveAssetUrl(project.image)}
                      alt={project.title}
                      className="h-14 w-20 shrink-0 rounded-lg border border-slate-200 object-cover dark:border-slate-700"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                        {project.title}
                      </h4>
                      {project.featured && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                          <Star className="h-3 w-3 fill-current" />
                          Featured
                        </span>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                      {project.description}
                    </p>
                    {project.tags?.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {project.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => onChange(moveArrayItem(projects, index, index - 1))}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                    title="Move up"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={index === projects.length - 1}
                    onClick={() => onChange(moveArrayItem(projects, index, index + 1))}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                    title="Move down"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(project)}
                    className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-brand-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    title="Edit"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(project)}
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
        title="Delete Project"
        message={`Remove project "${deleteTarget?.title}" from your portfolio?`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
