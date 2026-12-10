import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal } from 'lucide-react';

const SESSION_FLAG = 'portfolio_preloader_seen';

export function Preloader({ name = 'Nahid Hasan', ready = true }) {
  const [visible, setVisible] = useState(() => {
    try {
      return !window.sessionStorage.getItem(SESSION_FLAG);
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!visible || !ready) return undefined;
    const timer = setTimeout(() => {
      setVisible(false);
      try {
        window.sessionStorage.setItem(SESSION_FLAG, '1');
      } catch {
        // Ignore storage restrictions
      }
    }, 850);
    return () => clearTimeout(timer);
  }, [visible, ready]);

  const codeName = String(name || 'Nahid Hasan').replace(/\s+/g, '');

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader"
          initial={{ y: 0, opacity: 1 }}
          exit={{
            y: '-100%',
            transition: { duration: 0.72, ease: [0.76, 0, 0.24, 1] },
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#070b14] px-6 text-white"
        >
          <motion.div
            initial={{ scale: 0.84, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center text-center"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-cyan-500 shadow-2xl shadow-brand-600/40">
              <Terminal className="h-8 w-8 text-white" />
            </div>

            <p className="mt-5 font-mono text-lg font-bold tracking-tight sm:text-xl">
              <span className="text-brand-400">&lt;</span>
              {codeName}
              <span className="text-cyan-400"> /&gt;</span>
            </p>

            <p className="mt-1.5 font-mono text-xs text-slate-400">
              $ dotnet run --configuration Release
            </p>

            <div className="mt-5 h-1 w-44 overflow-hidden rounded-full bg-slate-800">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '0%' }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full rounded-full bg-gradient-to-r from-brand-500 via-indigo-400 to-cyan-400"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
