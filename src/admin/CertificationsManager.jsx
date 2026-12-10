import { useState } from 'react';
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, Check, X } from 'lucide-react';
import { FileUploader } from '../components/ui/FileUploader';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { resolveAssetUrl } from '../services/githubService';
import { getNextId, moveArrayItem } from '../utils/validation';

const EMPTY_FORM = {
  title: '',
  issuer: '',
  issueDate: '',
  expiryDate: '',
  credentialId: '',
  credentialUrl: '',
  image: '',
};

export function CertificationsManager({ certifications = [], onChange, onNotify }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.issuer.trim()) {
      onNotify?.('Certification title and issuing organization are required.', 'error');
      return;
    }

    const record = {
      title: form.title.trim(),
      issuer: form.issuer.trim(),
      issueDate: form.issueDate.trim(),
      expiryDate: form.expiryDate.trim(),
      credentialId: form.credentialId.trim(),
      credentialUrl: form.credentialUrl.trim(),
      image: form.image.trim(),
    };

    if (editingId !== null) {
      onChange(certifications.map((c) => (c.id === editingId ? { ...c, ...record } : c)));
      setEditingId(null);
      onNotify?.(`Updated certification "${record.title}".`, 'success');
    } else {
      onChange([{ id: getNextId(certifications), ...record }, ...certifications]);
      onNotify?.(`Added certification "${record.title}".`, 'success');
    }
    setForm(EMPTY_FORM);
  }

  function startEdit(cert) {
    setEditingId(cert.id);
    setForm({
      title: cert.title || '',
      issuer: cert.issuer || '',
      issueDate: cert.issueDate || '',
      expiryDate: cert.expiryDate || '',
      credentialId: cert.credentialId || '',
      credentialUrl: cert.credentialUrl || '',
      image: cert.image || '',
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    onChange(certifications.filter((c) => c.id !== deleteTarget.id));
    if (editingId === deleteTarget.id) cancelEdit();
    onNotify?.(`Removed certification "${deleteTarget.title}".`, 'info');
    setDeleteTarget(null);
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="card-surface p-6">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          {editingId !== null ? 'Edit Certification' : 'Add Certification'}
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Certification Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Cisco Certified Network Associate (CCNA)"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Issuing Organization *
            </label>
            <input
              type="text"
              required
              value={form.issuer}
              onChange={(e) => setForm((f) => ({ ...f, issuer: e.target.value }))}
              placeholder="Cisco / Microsoft / CompTIA"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Issue Date
            </label>
            <input
              type="text"
              value={form.issueDate}
              onChange={(e) => setForm((f) => ({ ...f, issueDate: e.target.value }))}
              placeholder="2024 or May 2024"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Expiry Date (optional)
            </label>
            <input
              type="text"
              value={form.expiryDate}
              onChange={(e) => setForm((f) => ({ ...f, expiryDate: e.target.value }))}
              placeholder="2027"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Credential ID (optional)
            </label>
            <input
              type="text"
              value={form.credentialId}
              onChange={(e) => setForm((f) => ({ ...f, credentialId: e.target.value }))}
              placeholder="CERT-123456"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Verification URL
            </label>
            <input
              type="url"
              value={form.credentialUrl}
              onChange={(e) => setForm((f) => ({ ...f, credentialUrl: e.target.value }))}
              placeholder="https://www.credly.com/badges/..."
              className="input-field"
            />
          </div>

          <div className="sm:col-span-2">
            <FileUploader
              label="Certificate Image"
              category="certificates"
              kind="image"
              value={form.image}
              onChange={(path) => setForm((f) => ({ ...f, image: path }))}
              onNotify={onNotify}
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <button type="submit" className="btn-primary">
            {editingId !== null ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {editingId !== null ? 'Update Certification' : 'Add Certification'}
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
            Certifications ({certifications.length})
          </h3>
        </div>

        {certifications.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No certifications added yet.
          </p>
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {certifications.map((cert, index) => (
              <li
                key={cert.id}
                className="flex flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  {cert.image && (
                    <img
                      src={resolveAssetUrl(cert.image)}
                      alt={cert.title}
                      className="h-12 w-16 shrink-0 rounded-lg border border-slate-200 object-cover dark:border-slate-700"
                    />
                  )}
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {cert.title}
                    </h4>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-brand-700 dark:text-brand-400">
                        {cert.issuer}
                      </span>
                      {cert.issueDate ? ` · Issued ${cert.issueDate}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => onChange(moveArrayItem(certifications, index, index - 1))}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                    title="Move up"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={index === certifications.length - 1}
                    onClick={() => onChange(moveArrayItem(certifications, index, index + 1))}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                    title="Move down"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(cert)}
                    className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-brand-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    title="Edit"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(cert)}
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
        title="Delete Certification"
        message={`Remove "${deleteTarget?.title}" (${deleteTarget?.issuer})?`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
