export const UPLOAD_LIMITS = {
  image: {
    maxBytes: Infinity, // No size limit — large phone photos are auto-optimized before upload
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    acceptAttr: 'image/jpeg,image/png,image/webp,image/gif,image/*',
    label: 'JPG, PNG, WebP, or GIF (any size — auto-optimized)',
  },
  resume: {
    maxBytes: 20 * 1024 * 1024, // 20 MB
    allowedTypes: ['application/pdf'],
    acceptAttr: 'application/pdf',
    label: 'PDF document (max 20 MB)',
  },
};

export function isValidHttpOrRelativeUrl(value) {
  if (!value || !String(value).trim()) return true;
  const trimmed = String(value).trim();
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('./uploads/')) return true;
  if (trimmed.startsWith('mailto:') || trimmed.startsWith('tel:')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isValidEmail(email) {
  if (!email || !String(email).trim()) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
}

export function validateUploadFile(file, kind = 'image') {
  const rules = UPLOAD_LIMITS[kind] || UPLOAD_LIMITS.image;
  if (!file) return 'Please select a file.';
  const isImage = kind === 'image' && String(file.type || '').startsWith('image/');
  if (!isImage && !rules.allowedTypes.includes(file.type)) {
    return `Unsupported file type. Allowed: ${rules.label}.`;
  }
  if (Number.isFinite(rules.maxBytes) && file.size > rules.maxBytes) {
    const maxMb = (rules.maxBytes / (1024 * 1024)).toFixed(0);
    return `File is too large. Maximum allowed size is ${maxMb} MB.`;
  }
  return null;
}

export function validatePortfolioData(data) {
  const errors = [];
  if (!data || typeof data !== 'object') {
    return ['Portfolio payload must be a valid object.'];
  }

  const info = data.personalInfo || {};
  if (!info.name || !info.name.trim()) {
    errors.push('Full Name in Personal Info is required.');
  }
  if (!info.designation || !info.designation.trim()) {
    errors.push('Professional Designation in Personal Info is required.');
  }
  if (info.email && !isValidEmail(info.email)) {
    errors.push('Personal Info email address is not valid.');
  }
  if (info.profileImage && !isValidHttpOrRelativeUrl(info.profileImage)) {
    errors.push('Profile image URL must be a valid HTTP(S) or /uploads/ path.');
  }
  if (info.resume && !isValidHttpOrRelativeUrl(info.resume)) {
    errors.push('Resume URL must be a valid HTTP(S) or /uploads/ path.');
  }

  for (const skill of data.skills || []) {
    if (!skill.name?.trim()) errors.push('Every skill must have a name.');
    const level = Number(skill.level);
    if (Number.isNaN(level) || level < 0 || level > 100) {
      errors.push(`Skill "${skill.name || 'Unnamed'}" proficiency must be between 0 and 100.`);
    }
  }

  for (const exp of data.experience || []) {
    if (!exp.company?.trim() || !exp.position?.trim()) {
      errors.push('Every experience entry requires both a company and position.');
    }
  }

  for (const proj of data.projects || []) {
    if (!proj.title?.trim()) errors.push('Every project must have a title.');
    if (proj.liveUrl && !isValidHttpOrRelativeUrl(proj.liveUrl)) {
      errors.push(`Project "${proj.title}" has an invalid Live URL.`);
    }
    if (proj.githubUrl && !isValidHttpOrRelativeUrl(proj.githubUrl)) {
      errors.push(`Project "${proj.title}" has an invalid GitHub URL.`);
    }
  }

  for (const edu of data.education || []) {
    if (!edu.institution?.trim() || !edu.degree?.trim()) {
      errors.push('Every education entry requires an institution and degree.');
    }
  }

  for (const cert of data.certifications || []) {
    if (!cert.title?.trim() || !cert.issuer?.trim()) {
      errors.push('Every certification requires a title and issuing organization.');
    }
    if (cert.credentialUrl && !isValidHttpOrRelativeUrl(cert.credentialUrl)) {
      errors.push(`Certification "${cert.title}" has an invalid verification URL.`);
    }
  }

  for (const link of data.socialLinks || []) {
    if (!link.url?.trim() || !isValidHttpOrRelativeUrl(link.url)) {
      errors.push(`Social link "${link.platform || link.label || 'Unnamed'}" has an invalid URL.`);
    }
  }

  return errors;
}

export function getNextId(items = []) {
  const maxId = items.reduce((max, item) => {
    const n = Number(item?.id);
    return Number.isFinite(n) && n > max ? n : max;
  }, 0);
  return maxId + 1;
}

export function moveArrayItem(list, fromIndex, toIndex) {
  if (toIndex < 0 || toIndex >= list.length || fromIndex === toIndex) return list;
  const copy = [...list];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}

export function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
