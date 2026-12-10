import { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { Server, Database, Layers, Sparkles, ChevronDown } from 'lucide-react';

/**
 * Savoy-inspired Scroll-Scrubbed Pinned Orbital & Multi-Act Storytelling Stage.
 *
 * Uses a tall relative container (`h-[270vh]`) with a `sticky top-0 h-screen` stage:
 * - Giant circular SVG orbital text ring rotates continuously (`0deg -> -220deg`) on scroll
 * - 3 engineering acts smoothly crossfade, scale, and tilt in sequence
 * - Dynamic tech pills from db.json radiate outward with multi-plane parallax & rotation
 */
export function TechShowcase({ data }) {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 24,
    restDelta: 0.001,
  });

  // Orbital SVG text ring continuous rotation (Savoy HomeScoop2 signature)
  const orbitRotate = useTransform(smooth, [0, 1], [0, -220]);
  const innerRingRotate = useTransform(smooth, [0, 1], [0, 140]);
  const glowScale = useTransform(smooth, [0, 0.5, 1], [0.85, 1.25, 0.95]);

  // Act 1: Enterprise Backend (0.0 -> 0.36)
  const act1Opacity = useTransform(smooth, [0, 0.24, 0.35], [1, 1, 0]);
  const act1Y = useTransform(smooth, [0, 0.24, 0.36], [0, 0, -90]);
  const act1Scale = useTransform(smooth, [0, 0.24, 0.36], [1, 1.03, 0.86]);
  const act1Rotate = useTransform(smooth, [0, 0.36], [0, -6]);

  // Act 2: Clean Architecture & Data (0.28 -> 0.72)
  const act2Opacity = useTransform(smooth, [0.27, 0.38, 0.62, 0.72], [0, 1, 1, 0]);
  const act2Y = useTransform(smooth, [0.27, 0.38, 0.62, 0.72], [90, 0, 0, -90]);
  const act2Scale = useTransform(smooth, [0.27, 0.38, 0.62, 0.72], [0.84, 1, 1.03, 0.86]);
  const act2Rotate = useTransform(smooth, [0.27, 0.38, 0.72], [6, 0, -6]);

  // Act 3: Production Systems (0.64 -> 1.0)
  const act3Opacity = useTransform(smooth, [0.63, 0.75, 1], [0, 1, 1]);
  const act3Y = useTransform(smooth, [0.63, 0.75, 1], [90, 0, -12]);
  const act3Scale = useTransform(smooth, [0.63, 0.75, 1], [0.84, 1, 1.03]);
  const act3Rotate = useTransform(smooth, [0.63, 0.75, 1], [6, 0, 0]);

  // Progress indicator widths (Savoy elongated pill dot style)
  const dot1Width = useTransform(smooth, [0, 0.33, 0.36], [28, 28, 8]);
  const dot2Width = useTransform(smooth, [0.3, 0.36, 0.65, 0.7], [8, 28, 28, 8]);
  const dot3Width = useTransform(smooth, [0.64, 0.72, 1], [8, 28, 28]);

  // Radial tech-burst floating pills (Savoy HomeWhatsInSavoy burst style)
  const burstScale = useTransform(smooth, [0, 0.45, 0.9, 1], [0.72, 1.05, 1, 0.92]);
  const burstOpacity = useTransform(smooth, [0, 0.15, 0.88, 1], [0.35, 0.95, 0.95, 0.4]);

  const leftTopX = useTransform(smooth, [0, 0.5, 1], [40, -18, -50]);
  const leftTopY = useTransform(smooth, [0, 0.5, 1], [50, -10, -65]);
  const leftTopRot = useTransform(smooth, [0, 1], [-14, 8]);

  const rightTopX = useTransform(smooth, [0, 0.5, 1], [-40, 22, 55]);
  const rightTopY = useTransform(smooth, [0, 0.5, 1], [45, -18, -70]);
  const rightTopRot = useTransform(smooth, [0, 1], [15, -9]);

  const leftMidX = useTransform(smooth, [0, 0.5, 1], [30, -34, -18]);
  const leftMidY = useTransform(smooth, [0, 0.5, 1], [25, 0, -40]);
  const leftMidRot = useTransform(smooth, [0, 1], [10, -12]);

  const rightMidX = useTransform(smooth, [0, 0.5, 1], [-30, 34, 18]);
  const rightMidY = useTransform(smooth, [0, 0.5, 1], [35, -6, -45]);
  const rightMidRot = useTransform(smooth, [0, 1], [-10, 12]);

  const leftBotX = useTransform(smooth, [0, 0.5, 1], [45, -16, -48]);
  const leftBotY = useTransform(smooth, [0, 0.5, 1], [-30, 16, 48]);
  const leftBotRot = useTransform(smooth, [0, 1], [-12, 10]);

  const rightBotX = useTransform(smooth, [0, 0.5, 1], [-45, 18, 48]);
  const rightBotY = useTransform(smooth, [0, 0.5, 1], [-25, 18, 52]);
  const rightBotRot = useTransform(smooth, [0, 1], [12, -10]);

  // Pull real skill labels dynamically from db.json with clean fallbacks
  const skillNames = (data?.skills || []).map((s) => s.name);
  const floatBadges = [
    { label: skillNames[0] || 'C# & .NET', style: { x: leftTopX, y: leftTopY, rotate: leftTopRot }, pos: 'left-[6%] top-[20%]' },
    { label: skillNames[1] || 'ASP.NET Core', style: { x: rightTopX, y: rightTopY, rotate: rightTopRot }, pos: 'right-[6%] top-[22%]' },
    { label: skillNames[4] || 'MSSQL Server', style: { x: leftMidX, y: leftMidY, rotate: leftMidRot }, pos: 'left-[4%] top-[52%]' },
    { label: skillNames[5] || 'Dapper & EF Core', style: { x: rightMidX, y: rightMidY, rotate: rightMidRot }, pos: 'right-[4%] top-[50%]' },
    { label: skillNames[7] || 'CQRS & Repository', style: { x: leftBotX, y: leftBotY, rotate: leftBotRot }, pos: 'left-[9%] bottom-[19%]' },
    { label: skillNames[9] || 'Angular & TypeScript', style: { x: rightBotX, y: rightBotY, rotate: rightBotRot }, pos: 'right-[9%] bottom-[20%]' },
  ];

  const projectsCount = data?.projects?.length || 7;
  const skillsCount = data?.skills?.length || 14;

  return (
    <section
      ref={containerRef}
      aria-label="Interactive .NET Engineering Showcase"
      className="relative h-[250vh] border-b border-slate-200/70 bg-gradient-to-b from-slate-100 via-white to-slate-50 dark:border-slate-800/80 dark:from-[#080d1a] dark:via-[#0b1122] dark:to-[#070b14]"
    >
      <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden px-4">
        {/* Ambient pulsating gradient behind orbital ring */}
        <motion.div
          aria-hidden="true"
          style={{ scale: glowScale }}
          className="pointer-events-none absolute h-[28rem] w-[28rem] rounded-full bg-gradient-to-tr from-brand-600/20 via-indigo-500/15 to-cyan-400/20 blur-3xl dark:from-brand-600/25 dark:to-cyan-500/20"
        />

        {/* Scroll-Scrubbed Rotating Orbital Text Ring */}
        <motion.div
          aria-hidden="true"
          style={{ rotate: orbitRotate }}
          className="pointer-events-none absolute flex h-[340px] w-[340px] items-center justify-center sm:h-[490px] sm:w-[490px] lg:h-[560px] lg:w-[560px]"
        >
          <svg viewBox="0 0 500 500" className="h-full w-full overflow-visible">
            <defs>
              <path
                id="dotnet-orbit-path"
                d="M 250, 250 m -208, 0 a 208,208 0 1,1 416,0 a 208,208 0 1,1 -416,0"
              />
            </defs>
            <circle
              cx="250"
              cy="250"
              r="208"
              fill="none"
              className="stroke-brand-300/40 dark:stroke-brand-500/20"
              strokeWidth="1"
              strokeDasharray="6 8"
            />
            <text className="fill-brand-700/60 font-mono text-[13.5px] font-semibold uppercase tracking-[0.34em] dark:fill-cyan-300/55">
              <textPath href="#dotnet-orbit-path" startOffset="0%">
                ASP.NET CORE • C# • WEB API • MSSQL SERVER • DAPPER • CQRS • ANGULAR • ERP &amp; POS •
              </textPath>
            </text>
          </svg>
        </motion.div>

        {/* Counter-rotating inner dashed orbit */}
        <motion.div
          aria-hidden="true"
          style={{ rotate: innerRingRotate }}
          className="pointer-events-none absolute h-[250px] w-[250px] rounded-full border border-dashed border-cyan-500/25 sm:h-[360px] sm:w-[360px]"
        />

        {/* Floating Radial Tech-Burst Pills (desktop & tablet) */}
        <div className="pointer-events-none absolute inset-0 hidden md:block">
          {floatBadges.map((item) => (
            <motion.div
              key={item.label}
              style={{
                ...item.style,
                scale: burstScale,
                opacity: burstOpacity,
              }}
              className={`absolute ${item.pos} rounded-2xl border border-brand-200/80 bg-white/85 px-4 py-2 font-mono text-xs font-semibold text-slate-800 shadow-lg shadow-brand-900/5 backdrop-blur-md dark:border-brand-500/30 dark:bg-slate-900/80 dark:text-cyan-200`}
            >
              <span className="mr-1.5 text-brand-500 dark:text-brand-400">#</span>
              {item.label}
            </motion.div>
          ))}
        </div>

        {/* Center 3-Act Crossfading Stage */}
        <div className="relative z-10 flex h-[320px] w-full max-w-lg items-center justify-center text-center">
          {/* ACT 1 */}
          <motion.div
            style={{ opacity: act1Opacity, y: act1Y, scale: act1Scale, rotate: act1Rotate }}
            className="absolute inset-x-0 flex flex-col items-center px-4"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-indigo-500 text-white shadow-xl shadow-brand-600/30">
              <Server className="h-7 w-7" />
            </span>
            <span className="mt-4 font-mono text-xs font-semibold uppercase tracking-widest text-brand-600 dark:text-cyan-400">
              01 / Enterprise Backend
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              C# &amp; ASP.NET Core
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              High-throughput RESTful Web APIs, ASP.NET Framework services, MVC web apps, and desktop WinForms POS engineered for reliability.
            </p>
          </motion.div>

          {/* ACT 2 */}
          <motion.div
            style={{ opacity: act2Opacity, y: act2Y, scale: act2Scale, rotate: act2Rotate }}
            className="absolute inset-x-0 flex flex-col items-center px-4"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-brand-600 text-white shadow-xl shadow-cyan-500/30">
              <Database className="h-7 w-7" />
            </span>
            <span className="mt-4 font-mono text-xs font-semibold uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
              02 / Clean Architecture &amp; Data
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              CQRS, Dapper &amp; MSSQL
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              Repository Pattern, Entity Framework Core, LINQ, Role-Based Auth, and tuned SQL Server pipelines across {skillsCount}+ core technologies.
            </p>
          </motion.div>

          {/* ACT 3 */}
          <motion.div
            style={{ opacity: act3Opacity, y: act3Y, scale: act3Scale, rotate: act3Rotate }}
            className="absolute inset-x-0 flex flex-col items-center px-4"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-brand-600 text-white shadow-xl shadow-emerald-500/30">
              <Layers className="h-7 w-7" />
            </span>
            <span className="mt-4 font-mono text-xs font-semibold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
              03 / Production Delivery
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              ERP, VAT &amp; POS Systems
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              {projectsCount} delivered systems spanning VAT Management, Hotel &amp; Restaurant ERP, Accounting, Inventory, RDLC &amp; Crystal Reporting.
            </p>
          </motion.div>
        </div>

        {/* Bottom Progress Pill Dots (Savoy pagination aesthetic) */}
        <div className="absolute bottom-8 flex flex-col items-center gap-3">
          <div className="flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/80 px-3.5 py-2 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
            <motion.span
              style={{ width: dot1Width }}
              className="h-2 rounded-full bg-brand-600 dark:bg-brand-400"
            />
            <motion.span
              style={{ width: dot2Width }}
              className="h-2 rounded-full bg-cyan-500 dark:bg-cyan-400"
            />
            <motion.span
              style={{ width: dot3Width }}
              className="h-2 rounded-full bg-emerald-500 dark:bg-emerald-400"
            />
          </div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
            <Sparkles className="h-3 w-3 text-brand-500 dark:text-cyan-400" />
            Scroll to scrub the .NET stack
            <ChevronDown className="h-3 w-3 animate-bounce" />
          </span>
        </div>
      </div>
    </section>
  );
}
