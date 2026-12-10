import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Menu, X, Sun, Moon, ShieldCheck, Terminal } from 'lucide-react';
import { smoothScrollToId } from './motion/SmoothScroll';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', num: '00' },
  { id: 'about', label: 'About', num: '01' },
  { id: 'skills', label: 'Skills', num: '02' },
  { id: 'experience', label: 'Experience', num: '03' },
  { id: 'projects', label: 'Projects', num: '04' },
  { id: 'education', label: 'Education', num: '05' },
  { id: 'certifications', label: 'Certs', num: '06' },
  { id: 'contact', label: 'Contact', num: '07' },
];

export function Navbar({ personalInfo, isDark, toggleTheme, previewMode = false }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (previewMode) return undefined;
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => {
      window.removeEventListener('scroll', onScroll);
      observer.disconnect();
    };
  }, [previewMode]);

  function scrollToSection(sectionId) {
    setMenuOpen(false);
    setActiveId(sectionId);
    smoothScrollToId(sectionId);
  }

  const name = personalInfo?.name || 'Nahid Hasan';
  const codeBrand = name.replace(/\s+/g, '');

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-200 ${
        scrolled
          ? 'border-b border-slate-200/80 bg-white/85 shadow-sm backdrop-blur-md dark:border-slate-800/80 dark:bg-[#070b14]/85'
          : 'border-b border-transparent bg-slate-50/75 backdrop-blur-sm dark:bg-[#070b14]/75'
      }`}
    >
      <nav
        className="container-wide flex h-16 items-center justify-between"
        aria-label="Main navigation"
      >
        {/* Coding Brand */}
        <button
          type="button"
          onClick={() => scrollToSection('home')}
          className="group flex items-center gap-2.5 text-left focus:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-cyan-500 text-white shadow-sm shadow-brand-600/25 transition group-hover:scale-105">
            <Terminal className="h-4 w-4" />
          </span>
          <div className="leading-tight">
            <span className="block font-mono text-sm font-bold text-slate-900 dark:text-white">
              <span className="text-brand-600 dark:text-brand-400">&lt;</span>
              {codeBrand}
              <span className="text-cyan-600 dark:text-cyan-400"> /&gt;</span>
            </span>
            <span className="hidden font-mono text-[10px] text-slate-500 sm:block dark:text-slate-400">
              .NET · ASP.NET Core · C#
            </span>
          </div>
        </button>

        {/* Desktop links */}
        <ul className="hidden items-center gap-0.5 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = activeId === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className={`relative inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-mono text-xs font-medium transition ${
                    active
                      ? 'text-brand-700 dark:text-brand-300'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-lg bg-brand-50 dark:bg-brand-500/15"
                    />
                  )}
                  <span className="text-[10px] text-cyan-600/80 dark:text-cyan-400/80">
                    {item.num}.
                  </span>
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-brand-300 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-brand-500/50 dark:hover:bg-slate-800"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Light mode' : 'Dark mode'}
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {!previewMode && (
            <Link
              to="/admin"
              className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-xs font-semibold text-slate-700 transition hover:border-brand-400 hover:text-brand-700 sm:inline-flex dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-brand-500/50 dark:hover:text-brand-300"
              title="Open Admin Panel"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
              Admin
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 lg:hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden dark:border-slate-800 dark:bg-[#070b14]">
          <ul className="grid grid-cols-2 gap-1.5">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className={`flex w-full items-center gap-1.5 rounded-xl px-3 py-2 text-left font-mono text-xs font-medium transition ${
                    activeId === item.id
                      ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="text-[10px] text-cyan-500">{item.num}.</span>
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
          {!previewMode && (
            <div className="mt-3 border-t border-slate-200 pt-3 dark:border-slate-800">
              <Link
                to="/admin"
                onClick={() => setMenuOpen(false)}
                className="btn-secondary w-full justify-center py-2 font-mono text-xs"
              >
                <ShieldCheck className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                Admin Panel
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
