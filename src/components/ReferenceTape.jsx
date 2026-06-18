import { motion } from "framer-motion";

/**
 * Muestra la secuencia completa de referencias a página como una cinta
 * horizontal desplazable, resaltando la posición actual y marcando
 * cada paso pasado como hit/fault una vez ya se procesó.
 */
export default function ReferenceTape({
  referenceString,
  currentStep,
  history,
}) {
  return (
    <div className="w-full overflow-x-auto pb-2 pt-2">
      <div className="flex gap-1.5 min-w-max px-1">
        {referenceString.map((page, i) => {
          const past = history[i];
          const isCurrent = i === currentStep;
          const isDone = i < currentStep;

          let bg = "var(--bg-panel)";
          let border = "var(--line-soft)";
          let color = "var(--ink-dim)";

          if (isDone && past) {
            if (past.isHit) {
              bg = "rgba(57,255,136,0.08)";
              border = "var(--signal-hit-dim)";
              color = "var(--signal-hit)";
            } else {
              bg = "rgba(255,107,53,0.08)";
              border = "var(--signal-fault-dim)";
              color = "var(--signal-fault)";
            }
          }

          return (
            <div key={i} className="flex flex-col items-center gap-1 relative">
              {isCurrent && (
                <motion.div
                  layoutId="tape-pointer"
                  className="absolute -top-5 text-[10px] font-bold"
                  style={{ color: "var(--signal-active)" }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                >
                  ▼
                </motion.div>
              )}
              <motion.div
                className="w-8 h-8 rounded-md border flex items-center justify-center text-xs font-semibold font-mono"
                animate={{
                  backgroundColor: bg,
                  borderColor: isCurrent ? "var(--signal-active)" : border,
                  color: isCurrent ? "var(--ink-bright)" : color,
                  scale: isCurrent ? 1.12 : 1,
                }}
                transition={{ duration: 0.25 }}
              >
                {page}
              </motion.div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
