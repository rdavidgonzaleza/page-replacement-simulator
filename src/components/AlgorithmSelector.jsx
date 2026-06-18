import { motion } from 'framer-motion';
import { ALGORITHMS } from '../engine/index.js';

export default function AlgorithmSelector({ selected, onSelect }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
      {Object.values(ALGORITHMS).map((algo) => {
        const isActive = selected === algo.id;
        return (
          <motion.button
            key={algo.id}
            onClick={() => onSelect(algo.id)}
            whileTap={{ scale: 0.98 }}
            className="text-left p-4 rounded-lg border transition-colors relative overflow-hidden"
            style={{
              borderColor: isActive ? algo.color : 'var(--line-soft)',
              background: isActive ? 'var(--bg-raised)' : 'var(--bg-panel)',
            }}
          >
            {isActive && (
              <motion.div
                layoutId="algo-active-bar"
                className="absolute top-0 left-0 right-0 h-[3px]"
                style={{ background: algo.color }}
              />
            )}
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-display font-bold text-lg" style={{ color: 'var(--ink-bright)' }}>
                {algo.name}
              </span>
              <span
                className="text-[10px] font-mono px-1.5 py-0.5 rounded"
                style={{
                  background: isActive ? `${algo.color}22` : 'var(--bg-inset)',
                  color: isActive ? algo.color : 'var(--ink-dim)',
                }}
              >
                {algo.id.toUpperCase()}
              </span>
            </div>
            <p className="text-[11px] mb-1" style={{ color: 'var(--ink-mid)' }}>{algo.fullName}</p>
            <p className="text-[11px] leading-snug" style={{ color: 'var(--ink-dim)' }}>{algo.shortDesc}</p>
          </motion.button>
        );
      })}
    </div>
  );
}
