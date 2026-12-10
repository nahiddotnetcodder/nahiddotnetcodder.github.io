import { useRef, useState } from 'react';
import { Upload, Trash2, FileText, Image as ImageIcon, Loader2, ExternalLink } from 'lucide-react';
import { portfolioApi } from '../../services/api';
import { resolveAssetUrl } from '../../services/githubService';
import { UPLOAD_LIMITS, validateUploadFile } from '../../utils/validation';

/**
 * Automatically optimizes large camera/phone photos (e.g. 10–50 MB Samsung photos)
 * to crisp web-ready dimensions while preserving quality and aspect ratio, so any
 * image uploads quickly without hitting size limits.
 */
async function optimizeImageForUpload(file, category) {
  if (!file || file.type === 'image/gif') return file;

  const maxDimension = category === 'profile' ? 1200 : 1920;
  const skipThresholdBytes = 1.2 * 1024 * 1024; // Keep small web images untouched

  try {
    const img = await loadImageFromFile(file);
    const { naturalWidth: w, naturalHeight: h } = img;
    if (!w || !h) return file;

    const needsResize = w > maxDimension || h > maxDimension;
    const isStandardType =
      file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/webp';

    if (!needsResize && file.size <= skipThresholdBytes && isStandardType) {
      return file;
    }

    const scale = Math.min(1, maxDimension / Math.max(w, h));
    const targetW = Math.max(1, Math.round(w * scale));
    const targetH = Math.max(1, Math.round(h * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, targetW, targetH);

    // Prefer WebP for crisp quality & tiny footprint, fallback to JPEG
    const preferredMime = file.type === 'image/png' && !needsResize ? 'image/png' : 'image/jpeg';
    let blob = await canvasToBlob(canvas, preferredMime, 0.88);
    if (!blob) blob = await canvasToBlob(canvas, 'image/jpeg', 0.85);
    if (!blob) return file;

    // If still larger than 4 MB (very rare), step down quality slightly
    if (blob.size > 4 * 1024 * 1024) {
      const smaller = await canvasToBlob(canvas, 'image/jpeg', 0.78);
      if (smaller) blob = smaller;
    }

    const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : 'jpg';
    const baseName = file.name.replace(/\.[^/.]+$/, '') || 'photo';
    return new File([blob], `${baseName}.${ext}`, { type: blob.type });
  } catch {
    return file;
  }
}

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

function canvasToBlob(canvas, mime, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((b) => resolve(b), mime, quality);
  });
}

export function FileUploader({
  label,
  category = 'profile',
  kind = 'image', // 'image' | 'resume'
  value = '',
  onChange,
  onNotify,
  helperText,
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [localPreview, setLocalPreview] = useState('');
  const [error, setError] = useState('');

  const rules = UPLOAD_LIMITS[kind] || UPLOAD_LIMITS.image;
  const resolvedUrl = localPreview || resolveAssetUrl(value);

  async function handleSelect(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const validationErr = validateUploadFile(file, kind);
    if (validationErr) {
      setError(validationErr);
      onNotify?.(validationErr, 'error');
      return;
    }

    setError('');
    const tempObjectUrl = kind === 'image' ? URL.createObjectURL(file) : '';
    if (tempObjectUrl) setLocalPreview(tempObjectUrl);

    setUploading(true);
    try {
      const previousPath = value;
      const uploadTarget =
        kind === 'image' ? await optimizeImageForUpload(file, category) : file;
      const result = await portfolioApi.uploadFile({ file: uploadTarget, category });
      onChange?.(result.path);
      onNotify?.(`Uploaded successfully to ${result.path}`, 'success');

      // Clean up previous uploaded asset if replacing an existing /uploads/ file
      if (previousPath && previousPath.startsWith('/uploads/') && previousPath !== result.path) {
        portfolioApi.deleteFile(previousPath).catch(() => {});
      }
    } catch (err) {
      setError(err.message || 'Upload failed.');
      onNotify?.(err.message || 'Upload failed.', 'error');
    } finally {
      setUploading(false);
      if (tempObjectUrl) {
        setTimeout(() => {
          URL.revokeObjectURL(tempObjectUrl);
          setLocalPreview('');
        }, 400);
      }
    }
  }

  async function handleRemove() {
    if (!value) return;
    setDeleting(true);
    setError('');
    try {
      if (value.startsWith('/uploads/')) {
        await portfolioApi.deleteFile(value);
      }
      onChange?.('');
      onNotify?.('File removed.', 'info');
    } catch (err) {
      onChange?.('');
      onNotify?.(err.message || 'Reference cleared.', 'info');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
          {label}
        </label>
      )}

      <div className="flex flex-col gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4 sm:flex-row sm:items-center dark:border-slate-700 dark:bg-slate-900/50">
        {/* Preview box */}
        {kind === 'image' ? (
          <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
            {resolvedUrl ? (
              <img
                src={resolvedUrl}
                alt={label || 'Uploaded preview'}
                className="h-full w-full object-cover"
              />
            ) : (
              <ImageIcon className="h-7 w-7 text-slate-400" />
            )}
            {uploading && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-900/50">
                <Loader2 className="h-5 w-5 animate-spin text-white" />
              </div>
            )}
          </div>
        ) : (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-brand-600 dark:border-slate-700 dark:bg-slate-800 dark:text-brand-400">
            {uploading ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <FileText className="h-6 w-6" />
            )}
          </div>
        )}

        {/* Controls */}
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept={rules.acceptAttr}
              onChange={handleSelect}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading || deleting}
              onClick={() => inputRef.current?.click()}
              className="btn-secondary py-2 text-xs"
            >
              <Upload className="h-3.5 w-3.5" />
              {uploading ? 'Optimizing & Uploading...' : value ? 'Replace File' : 'Upload File'}
            </button>

            {value && (
              <>
                <a
                  href={resolvedUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary py-2 text-xs"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  View
                </a>
                <button
                  type="button"
                  disabled={uploading || deleting}
                  onClick={handleRemove}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {deleting ? 'Removing...' : 'Remove'}
                </button>
              </>
            )}
          </div>

          <p className="truncate font-mono text-xs text-slate-500 dark:text-slate-400">
            {value ? value : helperText || `Allowed: ${rules.label}`}
          </p>

          {error && <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}
        </div>
      </div>
    </div>
  );
}
