export function SectionHeading({ index, eyebrow, title, subtitle, align = 'left' }) {
  const centered = align === 'center';
  return (
    <div className={`mb-12 ${centered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}`}>
      <div className={`inline-flex items-center gap-2 ${centered ? 'justify-center' : ''}`}>
        {index && (
          <span className="font-mono text-xs font-semibold text-cyan-600 dark:text-cyan-400">
            {index}
          </span>
        )}
        {eyebrow && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 font-mono text-xs font-medium text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300">
            <span className="opacity-60">//</span>
            {eyebrow}
          </span>
        )}
      </div>
      <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-400">
          {subtitle}
        </p>
      )}
    </div>
  );
}
