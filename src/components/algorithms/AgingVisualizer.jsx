import { motion, AnimatePresence } from 'framer-motion';
import MemoryFrame from '../MemoryFrame.jsx';

function toBitsArray(value, bits) {
  return Array.from({ length: bits }, (_, i) => (value >> (bits - 1 - i)) & 1);
}

/**
 * Visualización de Aging. La firma visual es el registro de bits de
 * cada marco, mostrado como 8 LEDs binarios que se desplazan hacia la
 * derecha en cada paso (efecto de "envejecimiento"), con un nuevo bit
 * 1 insertándose por la izquierda cuando la página fue referenciada.
 */
export default function AgingVisualizer({ currentFrameState }) {
  if (!currentFrameState) return null;
  const { frames, targetIndex, victimIndex, isHit, meta } = currentFrameState;
  const bits = meta.registerBits;

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-wrap items-end justify-center gap-5 sm:gap-7">
        {frames.map((page, idx) => {
          let status = 'idle';
          if (idx === targetIndex) status = isHit ? 'hit' : 'fault-in';
          else if (idx === victimIndex) status = 'victim';

          const regValue = meta.registersAfter[idx];
          const bitArray = page === null ? Array(bits).fill(0) : toBitsArray(regValue, bits);

          return (
            <MemoryFrame key={idx} index={idx} page={page} status={status}>
              <div className="flex flex-col items-center gap-1">
                <div
                  className="flex gap-[2px] px-1.5 py-1.5 rounded-md"
                  style={{ background: 'var(--bg-inset)', border: '1px solid var(--line-soft)' }}
                >
                  <AnimatePresence mode="popLayout" initial={false}>
                    {bitArray.map((bit, bitIdx) => (
                      <motion.div
                        key={`${idx}-bit-${bitIdx}-${page}`}
                        layout
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.25, delay: bitIdx * 0.02 }}
                        className="w-2.5 h-3.5 rounded-[2px] flex items-end justify-center"
                        style={{
                          background: bit === 1 ? 'var(--signal-hit)' : 'var(--bg-panel)',
                          border: `1px solid ${bit === 1 ? 'var(--signal-hit)' : 'var(--line-mid)'}`,
                        }}
                      />
                    ))}
                  </AnimatePresence>
                </div>
                <span className="text-[9px] font-mono tabular-nums" style={{ color: 'var(--ink-dim)' }}>
                  {page === null ? '–' : regValue}
                </span>
              </div>
            </MemoryFrame>
          );
        })}
      </div>
      <p className="text-[11px] text-center max-w-md font-mono" style={{ color: 'var(--ink-dim)' }}>
        Cada registro se desplaza un bit a la derecha en cada paso. Un 1 a la izquierda
        indica uso reciente; los marcos cuyo registro decae a un valor menor envejecen
        y se vuelven candidatos a reemplazo.
      </p>
    </div>
  );
}
