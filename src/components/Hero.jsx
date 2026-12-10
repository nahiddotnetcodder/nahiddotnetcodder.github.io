import { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import {
  Download,
  MapPin,
  ArrowRight,
  Code2,
  FolderGit2,
  CheckCircle2,
} from 'lucide-react';
import { resolveAssetUrl } from '../services/githubService';
import { getInitials } from '../utils/validation';
import { SocialIcon } from './ui/SocialIcon';
import { LUXURY_EASE } from './motion/Reveal';
import { smoothScrollToId } from './motion/SmoothScroll';

export function Hero({ data }) {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 110, damping: 24 });

  // Multi-plane scroll parallax (Savoy-style layered depth)
  const copyY = useTransform(smooth, [0, 1], [0, -56]);
  const copyOpacity = useTransform(smooth, [0, 0.85], [1, 0.35]);
  const ideY = useTransform(smooth, [0, 1], [0, -105]);
  const ideRotate = useTransform(smooth, [0, 1], [0, -3.5]);
  const ideScale = useTransform(smooth, [0, 1], [1, 0.94]);
  const orbTopY = useTransform(smooth, [0, 1], [0, 90]);

  const info = data?.personalInfo || {};
  const socialLinks = data?.socialLinks || [];
  const skills = data?.skills || [];
  const experience = data?.experience || [];
  const projects = data?.projects || [];
  const certifications = data?.certifications || [];

  const profileImg = resolveAssetUrl(info.profileImage);
  const resumeUrl = resolveAssetUrl(info.resume);
  const currentRole = experience[0];
  const topStack = skills.slice(0, 6).map((s) => s.name);
  const safeClassName = (info.name || 'Developer').replace(/[^A-Za-z0-9]/g, '') || 'Developer';

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative overflow-hidden bg-grid-pattern pb-20 pt-14 sm:pb-28 sm:pt-20"
    >
      {/* Parallax Ambient .NET Violet + Cyan Glows */}
      <motion.div
        aria-hidden="true"
        style={{ y: orbTopY }}
        className="pointer-events-none absolute -top-28 right-0 h-[28rem] w-[28rem] rounded-full bg-brand-600/15 blur-3xl dark:bg-brand-600/25"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 left-0 h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl dark:bg-cyan-500/15"
      />

      <div className="container-wide relative">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Column: Staggered Spring Entrance + Scroll Parallax */}
          <motion.div
            style={{ y: copyY, opacity: copyOpacity }}
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
            }}
            className="lg:col-span-6"
          >
            {info.availability && (
              <motion.div
                variants={heroItem}
                className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/90 px-3.5 py-1.5 font-mono text-xs font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
              >
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                {info.availability}
              </motion.div>
            )}

            <motion.p
              variants={heroItem}
              className="font-mono text-xs font-medium text-brand-600 sm:text-sm dark:text-cyan-400"
            >
              namespace {safeClassName}.Portfolio;
            </motion.p>

            <motion.h1
              variants={heroItem}
              className="mt-2 font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.45rem] lg:leading-[1.06] dark:text-white"
            >
              {info.name || 'Nahid Hasan'}
            </motion.h1>

            <motion.p
              variants={heroItem}
              className="mt-3 bg-gradient-to-r from-brand-600 via-indigo-500 to-cyan-500 bg-clip-text text-xl font-bold text-transparent sm:text-2xl dark:from-brand-400 dark:via-indigo-300 dark:to-cyan-300"
            >
              {info.designation || 'Software Engineer (.NET & ASP.NET Core)'}
            </motion.p>

            <motion.p
              variants={heroItem}
              className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300"
            >
              {info.tagline || info.about}
            </motion.p>

            {info.location && (
              <motion.div
                variants={heroItem}
                className="mt-4 inline-flex items-center gap-2 font-mono text-xs font-medium text-slate-500 dark:text-slate-400"
              >
                <MapPin className="h-3.5 w-3.5 text-brand-600 dark:text-cyan-400" />
                {info.location}
              </motion.div>
            )}

            {/* Dynamic Core Stack Chips */}
            {topStack.length > 0 && (
              <motion.div variants={heroItem} className="mt-6 flex flex-wrap gap-2">
                {topStack.map((item) => (
                  <motion.span
                    key={item}
                    whileHover={{ y: -2, scale: 1.04 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    className="cursor-default rounded-lg border border-slate-200 bg-white/85 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-900/85 dark:text-slate-300"
                  >
                    {item}
                  </motion.span>
                ))}
              </motion.div>
            )}

            {/* Signature Savoy-Inspired Pill CTA + Secondary Actions */}
            <motion.div variants={heroItem} className="mt-8 flex flex-wrap items-center gap-3">
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => smoothScrollToId('contact')}
                className="group inline-flex items-center gap-3 rounded-full border border-brand-500/60 bg-white p-1.5 pr-5 text-sm font-bold text-slate-900 shadow-lg shadow-brand-600/15 transition hover:border-brand-500 dark:border-brand-400/50 dark:bg-slate-900 dark:text-white"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-600 to-cyan-500 text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:scale-105">
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </span>
                <span>Hire / Contact Me</span>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => smoothScrollToId('projects')}
                className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white/90 px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-brand-400 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-200 dark:hover:border-brand-500/60"
              >
                <FolderGit2 className="h-4 w-4 text-brand-600 dark:text-cyan-400" />
                View Projects
              </motion.button>

              {resumeUrl && (
                <motion.a
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  href={resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white/90 px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-brand-400 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-200"
                >
                  <Download className="h-4 w-4" />
                  CV
                </motion.a>
              )}
            </motion.div>

            {/* Social Links */}
            {socialLinks.length > 0 && (
              <motion.div variants={heroItem} className="mt-7 flex flex-wrap items-center gap-2.5">
                {socialLinks.map((link) => (
                  <motion.a
                    key={link.id || link.url}
                    whileHover={{ y: -2 }}
                    href={link.url}
                    target={
                      link.url?.startsWith('mailto:') || link.url?.startsWith('tel:')
                        ? undefined
                        : '_blank'
                    }
                    rel={
                      link.url?.startsWith('mailto:') || link.url?.startsWith('tel:')
                        ? undefined
                        : 'noreferrer'
                    }
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-mono text-xs font-medium text-slate-700 shadow-sm transition hover:border-brand-400 hover:text-brand-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-brand-500/60 dark:hover:text-brand-300"
                  >
                    <SocialIcon platform={link.platform || link.label} className="h-3.5 w-3.5" />
                    {link.label || link.platform}
                  </motion.a>
                ))}
              </motion.div>
            )}
          </motion.div>

          {/* Right Column: Live Dynamic C# IDE Window with Entrance Tilt & Scroll Parallax */}
          <motion.div
            initial={{ opacity: 0, y: 44, rotate: 2.5, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
            transition={{ duration: 0.85, delay: 0.18, ease: LUXURY_EASE }}
            style={{ y: ideY, rotate: ideRotate, scale: ideScale }}
            className="lg:col-span-6"
          >
            <div className="code-window transition-shadow duration-500 hover:shadow-brand-600/25">
              {/* Editor Title Bar */}
              <div className="flex items-center justify-between border-b border-slate-800 bg-[#111827] px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-rose-500/85" />
                  <span className="h-3 w-3 rounded-full bg-amber-400/85" />
                  <span className="h-3 w-3 rounded-full bg-emerald-500/85" />
                  <span className="ml-2 inline-flex items-center gap-1.5 rounded-md bg-slate-800/90 px-2.5 py-0.5 font-mono text-[11px] font-medium text-slate-200">
                    <Code2 className="h-3.5 w-3.5 text-brand-400" />
                    {safeClassName}.cs
                  </span>
                </div>
                <span className="font-mono text-[10px] text-slate-400">.NET 8 / C#</span>
              </div>

              {/* Profile Header Strip inside IDE */}
              <div className="flex items-center gap-4 border-b border-slate-800/80 bg-slate-900/70 px-5 py-4">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 border-brand-500/60 bg-gradient-to-br from-brand-700 to-cyan-600 shadow-md">
                  {profileImg ? (
                    <img
                      src={profileImg}
                      alt={info.name || 'Profile'}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center font-display text-lg font-extrabold text-white">
                      {getInitials(info.name)}
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-sm font-bold text-white">
                    {info.name || 'Nahid Hasan'}
                  </p>
                  <p className="truncate font-mono text-xs text-cyan-400">
                    {currentRole
                      ? `${currentRole.position} @ ${currentRole.company}`
                      : info.designation}
                  </p>
                </div>
                <span className="hidden rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-400 sm:inline-block">
                  Build: Passing
                </span>
              </div>

              {/* Syntax-Highlighted Dynamic C# Code */}
              <div className="overflow-x-auto px-5 py-5 font-mono text-xs leading-relaxed sm:text-[13px]">
                <CodeLine num={1}>
                  <span className="text-brand-400">public sealed class</span>{' '}
                  <span className="text-amber-300">SoftwareEngineer</span>
                </CodeLine>
                <CodeLine num={2}>
                  <span className="text-slate-400">{'{'}</span>
                </CodeLine>
                <CodeLine num={3} indent>
                  <span className="text-brand-400">public string</span>{' '}
                  <span className="text-sky-300">Name</span>{' '}
                  <span className="text-slate-400">=&gt;</span>{' '}
                  <span className="text-emerald-400">"{info.name || 'Nahid Hasan'}"</span>;
                </CodeLine>
                <CodeLine num={4} indent>
                  <span className="text-brand-400">public string</span>{' '}
                  <span className="text-sky-300">Focus</span>{' '}
                  <span className="text-slate-400">=&gt;</span>{' '}
                  <span className="text-emerald-400">"ASP.NET Core, Web API &amp; Enterprise ERP"</span>;
                </CodeLine>
                <CodeLine num={5} indent>
                  <span className="text-brand-400">public string</span>{' '}
                  <span className="text-sky-300">Location</span>{' '}
                  <span className="text-slate-400">=&gt;</span>{' '}
                  <span className="text-emerald-400">"{info.location || 'Dhaka, Bangladesh'}"</span>;
                </CodeLine>
                <CodeLine num={6} indent>
                  <span className="text-brand-400">public string[]</span>{' '}
                  <span className="text-sky-300">Patterns</span>{' '}
                  <span className="text-slate-400">=</span> [
                  <span className="text-emerald-400">"CQRS"</span>,{' '}
                  <span className="text-emerald-400">"Repository"</span>,{' '}
                  <span className="text-emerald-400">"Dapper"</span>,{' '}
                  <span className="text-emerald-400">"EF Core"</span>];
                </CodeLine>
                <CodeLine num={7} indent>
                  <span className="text-brand-400">public</span>{' '}
                  <span className="text-amber-300">Metrics</span>{' '}
                  <span className="text-sky-300">Portfolio</span>{' '}
                  <span className="text-slate-400">=</span>{' '}
                  <span className="text-brand-400">new</span>(
                  <span className="text-cyan-300">Skills</span>:{' '}
                  <span className="text-orange-300">{skills.length}</span>,{' '}
                  <span className="text-cyan-300">Projects</span>:{' '}
                  <span className="text-orange-300">{projects.length}</span>,{' '}
                  <span className="text-cyan-300">Certs</span>:{' '}
                  <span className="text-orange-300">{certifications.length}</span>);
                </CodeLine>
                <CodeLine num={8} indent>
                  <span className="text-slate-500">// Live-synced dynamically via public/db.json</span>
                </CodeLine>
                <CodeLine num={9}>
                  <span className="text-slate-400">{'}'}</span>
                </CodeLine>
              </div>

              {/* Editor Status Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-[#111827] px-4 py-2 font-mono text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1.5 text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Synced with db.json
                </span>
                <div className="flex items-center gap-3">
                  <span>{experience.length} Roles</span>
                  <span>·</span>
                  <span>{projects.length} Projects</span>
                  <span>·</span>
                  <span>UTF-8</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Organic Curved Wave Cutout into Orbital Stage (Savoy signature) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden leading-none"
      >
        <svg viewBox="0 0 1440 72" fill="none" preserveAspectRatio="none" className="block h-9 w-full sm:h-14">
          <path
            d="M0,26 C360,82 1080,-16 1440,36 L1440,72 L0,72 Z"
            className="fill-slate-100 dark:fill-[#080d1a]"
          />
        </svg>
      </div>
    </section>
  );
}

const heroItem = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: LUXURY_EASE },
  },
};

function CodeLine({ num, indent = false, children }) {
  return (
    <div className="flex gap-4">
      <span className="w-5 shrink-0 select-none text-right text-slate-600">{num}</span>
      <div className={indent ? 'pl-4' : ''}>{children}</div>
    </div>
  );
}
