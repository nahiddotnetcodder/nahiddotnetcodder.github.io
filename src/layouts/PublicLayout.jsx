import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { SmoothScroll } from '../components/motion/SmoothScroll';

export function PublicLayout({ data, isDark, toggleTheme, previewMode = false, children }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#070b14] dark:text-slate-100">
      <SmoothScroll enabled={!previewMode} />
      <Navbar
        personalInfo={data?.personalInfo}
        isDark={isDark}
        toggleTheme={toggleTheme}
        previewMode={previewMode}
      />
      <main className="flex-1">{children}</main>
      <Footer data={data} previewMode={previewMode} />
    </div>
  );
}
