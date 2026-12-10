import { RefreshCw, AlertTriangle } from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';
import { Hero } from '../components/Hero';
import { About } from '../components/About';
import { Skills } from '../components/Skills';
import { Experience } from '../components/Experience';
import { Projects } from '../components/Projects';
import { Education } from '../components/Education';
import { Certifications } from '../components/Certifications';
import { Contact } from '../components/Contact';

export function PortfolioSections({ data }) {
  return (
    <>
      <Hero data={data} />
      <About data={data} />
      <Skills skills={data?.skills} />
      <Experience experience={data?.experience} />
      <Projects projects={data?.projects} />
      <Education education={data?.education} />
      <Certifications certifications={data?.certifications} />
      <Contact data={data} />
    </>
  );
}

export function Home({ portfolio, isDark, toggleTheme }) {
  const { data, loading, error, reload } = portfolio;

  if (loading && !data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600 dark:border-slate-800 dark:border-t-brand-400" />
        <p className="mt-4 text-sm font-medium text-slate-500 dark:text-slate-400">
          Loading portfolio...
        </p>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-slate-950">
        <div className="card-surface max-w-md p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
            Unable to Load Portfolio
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{error}</p>
          <button type="button" onClick={reload} className="btn-primary mt-6">
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <PublicLayout data={data} isDark={isDark} toggleTheme={toggleTheme}>
      <PortfolioSections data={data} />
    </PublicLayout>
  );
}
