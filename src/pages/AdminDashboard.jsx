import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '../layouts/AdminLayout';
import { DashboardOverview } from '../admin/DashboardOverview';
import { ProfileManager } from '../admin/ProfileManager';
import { SkillsManager } from '../admin/SkillsManager';
import { ExperienceManager } from '../admin/ExperienceManager';
import { ProjectsManager } from '../admin/ProjectsManager';
import { EducationManager } from '../admin/EducationManager';
import { CertificationsManager } from '../admin/CertificationsManager';
import { PreviewModal } from '../admin/PreviewModal';
import { ToastContainer } from '../components/ui/Toast';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { portfolioApi } from '../services/api';
import { validatePortfolioData } from '../utils/validation';

export function AdminDashboard({ auth, portfolio, isDark, toggleTheme }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [draft, setDraft] = useState(null);
  const [savedSnapshot, setSavedSnapshot] = useState('');
  const [sha, setSha] = useState(null);
  const [source, setSource] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [conflictState, setConflictState] = useState(null);
  const [discardDialogOpen, setDiscardDialogOpen] = useState(false);

  const notify = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Redirect unauthenticated users
  useEffect(() => {
    if (!auth.checking && !auth.isAuthenticated) {
      navigate('/login', { replace: true });
    }
  }, [auth.checking, auth.isAuthenticated, navigate]);

  const loadLatestFromApi = useCallback(async () => {
    setLoading(true);
    try {
      const result = await portfolioApi.fetchLatest();
      setDraft(result.data);
      setSha(result.sha);
      setSource(result.source);
      setSavedSnapshot(JSON.stringify(result.data));
      portfolio.setData(result.data);
      portfolio.setSha(result.sha);
    } catch (err) {
      if (portfolio.data) {
        setDraft(portfolio.data);
        setSha(portfolio.sha);
        setSource(portfolio.source);
        setSavedSnapshot(JSON.stringify(portfolio.data));
      }
      notify(err.message || 'Failed to sync latest db.json.', 'error');
    } finally {
      setLoading(false);
    }
  }, [notify, portfolio]);

  useEffect(() => {
    if (auth.isAuthenticated) {
      loadLatestFromApi();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.isAuthenticated]);

  const hasUnsavedChanges = useMemo(() => {
    if (!draft) return false;
    return JSON.stringify(draft) !== savedSnapshot;
  }, [draft, savedSnapshot]);

  // Warn before closing tab with unsaved changes
  useEffect(() => {
    if (!hasUnsavedChanges) return undefined;
    const handler = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [hasUnsavedChanges]);

  async function persistChanges(overrideSha = null) {
    if (!draft) return;

    const validationErrors = validatePortfolioData(draft);
    if (validationErrors.length > 0) {
      notify(validationErrors[0], 'error');
      return;
    }

    setSaving(true);
    try {
      const res = await portfolioApi.savePortfolio({
        data: draft,
        sha: overrideSha || sha,
        commitMessage: `chore(portfolio): update ${activeTab} via Admin Panel`,
      });
      setDraft(res.data);
      setSha(res.sha);
      setSavedSnapshot(JSON.stringify(res.data));
      portfolio.setData(res.data);
      portfolio.setSha(res.sha);
      setConflictState(null);
      notify('Portfolio saved to db.json successfully!', 'success');
    } catch (err) {
      if (err.status === 401) {
        notify('Your admin session expired. Please sign in again.', 'error');
        await auth.logout();
        navigate('/login', { replace: true });
        return;
      }
      if (err.status === 409 || err.code === 'CONFLICT') {
        setConflictState(err.details?.latest || null);
        notify('Save conflict detected: db.json changed elsewhere.', 'error');
        return;
      }
      notify(err.message || 'Failed to save changes to db.json.', 'error');
    } finally {
      setSaving(false);
    }
  }

  function handleDiscardConfirm() {
    if (savedSnapshot) {
      setDraft(JSON.parse(savedSnapshot));
      notify('Unsaved changes discarded.', 'info');
    }
    setDiscardDialogOpen(false);
  }

  async function handleLogout() {
    await auth.logout();
    navigate('/login', { replace: true });
  }

  if (auth.checking || !auth.isAuthenticated || (loading && !draft)) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600 dark:border-slate-800 dark:border-t-brand-400" />
        <p className="mt-4 text-sm font-medium text-slate-500 dark:text-slate-400">
          Loading Admin Panel...
        </p>
      </div>
    );
  }

  return (
    <>
      <AdminLayout
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        user={auth.user}
        hasUnsavedChanges={hasUnsavedChanges}
        saving={saving}
        onSave={() => persistChanges()}
        onDiscard={() => setDiscardDialogOpen(true)}
        onPreview={() => setPreviewOpen(true)}
        onLogout={handleLogout}
        isDark={isDark}
        toggleTheme={toggleTheme}
      >
        {activeTab === 'overview' && (
          <DashboardOverview
            draft={draft}
            source={source}
            onSelectTab={setActiveTab}
            onReloadLatest={loadLatestFromApi}
            reloading={loading}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileManager
            personalInfo={draft.personalInfo}
            socialLinks={draft.socialLinks}
            onUpdatePersonal={(personalInfo) => setDraft((d) => ({ ...d, personalInfo }))}
            onUpdateSocials={(socialLinks) => setDraft((d) => ({ ...d, socialLinks }))}
            onNotify={notify}
          />
        )}

        {activeTab === 'skills' && (
          <SkillsManager
            skills={draft.skills}
            onChange={(skills) => setDraft((d) => ({ ...d, skills }))}
            onNotify={notify}
          />
        )}

        {activeTab === 'experience' && (
          <ExperienceManager
            experience={draft.experience}
            onChange={(experience) => setDraft((d) => ({ ...d, experience }))}
            onNotify={notify}
          />
        )}

        {activeTab === 'projects' && (
          <ProjectsManager
            projects={draft.projects}
            onChange={(projects) => setDraft((d) => ({ ...d, projects }))}
            onNotify={notify}
          />
        )}

        {activeTab === 'education' && (
          <EducationManager
            education={draft.education}
            onChange={(education) => setDraft((d) => ({ ...d, education }))}
            onNotify={notify}
          />
        )}

        {activeTab === 'certifications' && (
          <CertificationsManager
            certifications={draft.certifications}
            onChange={(certifications) => setDraft((d) => ({ ...d, certifications }))}
            onNotify={notify}
          />
        )}
      </AdminLayout>

      {/* Live Preview Modal */}
      <PreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        data={draft}
        isDark={isDark}
        toggleTheme={toggleTheme}
      />

      {/* Discard Confirmation */}
      <ConfirmDialog
        open={discardDialogOpen}
        title="Discard Unsaved Changes"
        message="All edits made since your last save to db.json will be reverted. Are you sure?"
        confirmLabel="Discard Changes"
        onConfirm={handleDiscardConfirm}
        onCancel={() => setDiscardDialogOpen(false)}
      />

      {/* Simultaneous Edit Conflict Resolution */}
      <ConfirmDialog
        open={Boolean(conflictState)}
        title="Concurrent Update Conflict"
        variant="warning"
        message="db.json was modified in another session after you loaded it. You can reload the latest version from the server (losing your local draft), or overwrite it with your current draft."
        confirmLabel="Overwrite with My Draft"
        cancelLabel="Reload Latest from Server"
        onConfirm={() => {
          if (conflictState?.sha) {
            persistChanges(conflictState.sha);
          } else {
            setConflictState(null);
            loadLatestFromApi();
          }
        }}
        onCancel={() => {
          setConflictState(null);
          loadLatestFromApi();
        }}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
