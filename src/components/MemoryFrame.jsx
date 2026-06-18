import { motion, AnimatePresence } from 'framer-motion';

/**
 * Representa un único marco de memoria física. Cambia de color según
 * si la referencia actual produjo HIT, FAULT (victima saliendo) o está
 * en reposo. El contenido pasado por children permite que cada
 * algoritmo agregue su propia metadata visual (bits, contadores...).
 */
export default function MemoryFrame({
  index,
  page,
  status, // 'idle' | 'hit' | 'fault-in' | 'victim'
  children,
}) {
  const statusStyles = {
    idle: {
      borderColor: 'var(--line-mid)',
      boxShadow: 'none',
      bg: 'var(--bg-inset)',
    },
    hit: {
      borderColor: 'var(--signal-hit)',
      boxShadow: '0 0 0 3px rgba(57,255,136,0.15), 0 0 24px rgba(57,255,136,0.25)',
      bg: 'var(--bg-inset)',
    },
    'fault-in': {
      borderColor: 'var(--signal-fault)',
      boxShadow: '0 0 0 3px rgba(255,107,53,0.18), 0 0 24px rgba(255,107,53,0.28)',
      bg: 'var(--bg-inset)',
    },
    victim: {
      borderColor: 'var(--signal-victim)',
      boxShadow: '0 0 0 3px rgba(255,59,110,0.2)',
      bg: 'var(--bg-inset)',
    },
  };

  const s = statusStyles[status] || statusStyles.idle;

  return (
    <div className="flex flex-col items-center gap-1.5">
      <span className="text-[10px] tracking-widest uppercase" style={{ color: 'var(--ink-dim)' }}>
        marco {index}
      </span>
      <motion.div
        className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-lg border-2 flex items-center justify-center overflow-hidden"
        animate={{
          borderColor: s.borderColor,
          boxShadow: s.boxShadow,
          backgroundColor: s.bg,
        }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        <AnimatePresence mode="popLayout">
          {page !== null ? (
            <motion.span
              key={`${page}-${status}`}
              initial={{ opacity: 0, scale: 0.5, y: status === 'fault-in' ? 14 : 0 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.6, y: -14 }}
              transition={{ duration: 0.3 }}
              className="text-2xl sm:text-3xl font-bold font-display"
              style={{ color: 'var(--ink-bright)' }}
            >
              {page}
            </motion.span>
          ) : (
            <motion.span
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-xl"
              style={{ color: 'var(--ink-dim)' }}
            >
              ·
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
      {children}
    </div>
  );
}
