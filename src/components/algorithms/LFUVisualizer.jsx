import { motion, AnimatePresence } from 'framer-motion';
import MemoryFrame from '../MemoryFrame.jsx';

/**
 * Visualización de LFU. La firma visual es un "odómetro" de frecuencia
 * bajo cada marco: un contador mecánico que sube cada vez que esa
 * página se vuelve a referenciar, y que se reinicia con un efecto de
 * "caída" cuando una página nueva ocupa el marco.
 */
export default function LFUVisualizer({ currentFrameState }) {
  if (!currentFrameState) return null;
  const { frames, targetIndex, victimIndex, isHit, meta } = currentFrameState;

  return (
    <div className="flex flex-wrap items-end justify-center gap-5 sm:gap-7">
      {frames.map((page, idx) => {
        let status = 'idle';
        if (idx === targetIndex) status = isHit ? 'hit' : 'fault-in';
        else if (idx === victimIndex) status = 'victim';

        const freq = meta.frameFrequencies[idx];

        return (
          <MemoryFrame key={idx} index={idx} page={page} status={status}>
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md min-w-[3.5rem] justify-center"
              style={{ background: 'var(--bg-inset)', border: '1px solid var(--line-soft)' }}
            >
              <span className="text-[9px] uppercase tracking-wide" style={{ color: 'var(--ink-dim)' }}>
                freq
              </span>
              <div className="relative h-5 w-5 overflow-hidden">
                <AnimatePresence mode="popLayout">
                  <motion.span
                    key={freq === null ? 'empty' : `${idx}-${freq}-${page}`}
                    initial={{ y: -18, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 18, opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                    className="absolute inset-0 flex items-center justify-center text-sm font-bold font-mono"
                    style={{ color: freq === null ? 'var(--ink-dim)' : 'var(--signal-active)' }}
                  >
                    {freq === null ? '–' : freq}
                  </motion.span>
                </AnimatePresence>
              </div>
            </div>
          </MemoryFrame>
        );
      })}
    </div>
  );
}
