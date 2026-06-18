import { motion } from 'framer-motion';

function StatBlock({ label, value, color, suffix = '' }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] uppercase tracking-widest" style={{ color: 'var(--ink-dim)' }}>
        {label}
      </span>
      <motion.span
        key={value}
        initial={{ opacity: 0.4, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-bold font-display tabular-nums"
        style={{ color }}
      >
        {value}
        <span className="text-sm ml-0.5" style={{ color: 'var(--ink-dim)' }}>{suffix}</span>
      </motion.span>
    </div>
  );
}

export default function StatsPanel({ hits, faults, totalProcessed }) {
  const rate = totalProcessed > 0 ? ((faults / totalProcessed) * 100).toFixed(0) : 0;

  return (
    <div
      className="flex items-center gap-6 px-5 py-3 rounded-lg"
      style={{ background: 'var(--bg-panel)', border: '1px solid var(--line-soft)' }}
    >
      <StatBlock label="Aciertos" value={hits} color="var(--signal-hit)" />
      <div className="w-px h-8" style={{ background: 'var(--line-soft)' }} />
      <StatBlock label="Fallos" value={faults} color="var(--signal-fault)" />
      <div className="w-px h-8" style={{ background: 'var(--line-soft)' }} />
      <StatBlock label="Tasa de fallos" value={rate} suffix="%" color="var(--ink-bright)" />
    </div>
  );
}
