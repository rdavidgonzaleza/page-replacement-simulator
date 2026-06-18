import { useMemo } from "react";
import { motion } from "framer-motion";
import { ALGORITHMS, runSimulation } from "../engine/index.js";

export default function ComparisonView({ referenceString, frameCount }) {
  const results = useMemo(
    () =>
      Object.values(ALGORITHMS).map((algo) => ({
        ...algo,
        result: runSimulation(algo.id, referenceString, frameCount),
      })),
    [referenceString, frameCount],
  );

  const maxFaults = Math.max(...results.map((r) => r.result.stats.faults), 1);

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm font-mono" style={{ color: "var(--ink-mid)" }}>
        Comparación de los 3 algoritmos sobre la misma cadena de referencia y el
        mismo número de marcos ({frameCount}).
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {results.map(({ id, name, fullName, color, result }) => (
          <div
            key={id}
            className="flex flex-col gap-3 p-4 rounded-lg"
            style={{
              background: "var(--bg-panel)",
              border: "1px solid var(--line-soft)",
            }}
          >
            <div className="flex items-center justify-between">
              <span
                className="font-display font-bold"
                style={{ color: "var(--ink-bright)" }}
              >
                {name}
              </span>
              <span
                className="text-[10px] font-mono"
                style={{ color: "var(--ink-dim)" }}
              >
                {fullName}
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span
                  className="text-[10px] font-mono"
                  style={{ color: "var(--ink-dim)" }}
                >
                  fallos vs. el peor caso ({maxFaults})
                </span>
                <span
                  className="text-[10px] font-mono"
                  style={{ color: "var(--ink-dim)" }}
                >
                  {result.stats.faults}/{maxFaults}
                </span>
              </div>
              <div className="flex items-end gap-3">
                <div className="flex-1">
                  <div
                    className="w-full rounded-md overflow-hidden h-3"
                    style={{ background: "var(--bg-inset)" }}
                  >
                    <motion.div
                      className="h-full"
                      style={{ background: color }}
                      initial={{ width: 0 }}
                      animate={{
                        width: `${(result.stats.faults / maxFaults) * 100}%`,
                      }}
                      transition={{ duration: 0.6, ease: "easeOut" }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between font-mono text-sm">
              <span style={{ color: "var(--signal-fault)" }}>
                {result.stats.faults} fallos
              </span>
              <span style={{ color: "var(--signal-hit)" }}>
                {result.stats.hits} aciertos
              </span>
            </div>
            <span
              className="text-[11px] font-mono text-right"
              style={{ color: "var(--ink-dim)" }}
            >
              {(result.stats.faultRate * 100).toFixed(1)}% tasa de fallos
            </span>
          </div>
        ))}
      </div>

      <div
        className="overflow-x-auto rounded-lg"
        style={{ border: "1px solid var(--line-soft)" }}
      >
        <table className="w-full text-xs font-mono border-collapse min-w-[480px]">
          <thead>
            <tr style={{ background: "var(--bg-raised)" }}>
              <th
                className="text-left px-3 py-2"
                style={{ color: "var(--ink-dim)" }}
              >
                Paso
              </th>
              <th
                className="text-left px-3 py-2"
                style={{ color: "var(--ink-dim)" }}
              >
                Página
              </th>
              {results.map((r) => (
                <th
                  key={r.id}
                  className="text-left px-3 py-2"
                  style={{ color: r.color }}
                >
                  {r.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {referenceString.map((page, i) => (
              <tr key={i} style={{ borderTop: "1px solid var(--line-soft)" }}>
                <td className="px-3 py-1.5" style={{ color: "var(--ink-dim)" }}>
                  {i}
                </td>
                <td
                  className="px-3 py-1.5"
                  style={{ color: "var(--ink-bright)" }}
                >
                  {page}
                </td>
                {results.map((r) => {
                  const step = r.result.history[i];
                  return (
                    <td
                      key={r.id}
                      className="px-3 py-1.5"
                      style={{
                        color: step.isHit
                          ? "var(--signal-hit)"
                          : "var(--signal-fault)",
                      }}
                    >
                      {step.isHit ? "hit" : "fault"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
