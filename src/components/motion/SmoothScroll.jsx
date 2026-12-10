import { useEffect } from 'react';
import Lenis from 'lenis';
import { motion, useScroll, useSpring } from 'framer-motion';

/**
 * Enables Lenis damped inertia smooth scrolling (matching savoy.com.bd's fluid scroll feel)
 * plus a crisp top scroll-progress indicator.
 * Respects prefers-reduced-motion automatically.
 */
export function SmoothScroll({ enabled = true }) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  useEffect(() => {
    if (!enabled) return undefined;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    window.__portfolioLenis = lenis;
    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      if (window.__portfolioLenis === lenis) {
        delete window.__portfolioLenis;
      }
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-gradient-to-r from-brand-600 via-indigo-500 to-cyan-400 shadow-[0_0_12px_rgba(99,102,241,0.7)]"
    />
  );
}

/**
 * Helper used by Navbar / CTAs to scroll cleanly via Lenis when active.
 */
export function smoothScrollToId(sectionId) {
  const el = document.getElementById(sectionId);
  if (!el) return;
  if (window.__portfolioLenis) {
    window.__portfolioLenis.scrollTo(el, { offset: -72, duration: 1.25 });
  } else {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
