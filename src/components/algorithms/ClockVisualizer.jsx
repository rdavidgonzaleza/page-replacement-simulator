import { motion } from "framer-motion";
import { useMemo } from "react";

/**
 * Visualización de Clock (Second Chance). La firma visual es un reloj
 * circular literal: cada marco de memoria es un "nodo" distribuido en
 * círculo, con una manecilla (puntero) que rota hacia la posición
 * actual. Cada nodo muestra su use-bit como un pequeño LED.
 */
export default function ClockVisualizer({ currentFrameState, frameCount }) {
  const radius = 110;
  const center = 140;

  const positions = useMemo(() => {
    return Array.from({ length: frameCount }, (_, i) => {
      // Empezamos en la parte superior (12 en punto) y avanzamos en sentido horario
      const angle = (i / frameCount) * 2 * Math.PI - Math.PI / 2;
      return {
        x: center + radius * Math.cos(angle),
        y: center + radius * Math.sin(angle),
        angleDeg: (angle * 180) / Math.PI + 90,
      };
    });
  }, [frameCount]);

  if (!currentFrameState) return null;
  const { frames, targetIndex, victimIndex, isHit, meta } = currentFrameState;
  const pointerAngle = positions[meta.pointerEnd]
    ? (meta.pointerEnd / frameCount) * 360
    : 0;

  return (
    <div className="flex flex-col items-center gap-4">
      <svg viewBox="0 0 280 280" className="w-64 h-64 sm:w-72 sm:h-72">
        {/* Círculo guía */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="var(--line-soft)"
          strokeWidth="1.5"
          strokeDasharray="4 6"
        />

        {/* Manecilla del reloj apuntando a la posición actual del puntero */}
        {(() => {
          const targetPos = positions[meta.pointerEnd];
          const dx = targetPos.x - center;
          const dy = targetPos.y - center;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const handleLength = radius - 22;
          const tipX = center + (dx / dist) * handleLength;
          const tipY = center + (dy / dist) * handleLength;
          return (
            <motion.line
              x1={center}
              y1={center}
              animate={{ x2: tipX, y2: tipY }}
              stroke="var(--signal-active)"
              strokeWidth="3"
              strokeLinecap="round"
              transition={{ type: "spring", stiffness: 120, damping: 16 }}
            />
          );
        })()}
        <circle cx={center} cy={center} r="5" fill="var(--signal-active)" />

        {/* Nodos de marco distribuidos en círculo */}
        {positions.map((pos, idx) => {
          const page = frames[idx];
          const bit = meta.useBit[idx];
          let ringColor = "var(--line-mid)";
          let fillColor = "var(--bg-inset)";

          if (idx === targetIndex) {
            ringColor = isHit ? "var(--signal-hit)" : "var(--signal-fault)";
          } else if (idx === victimIndex) {
            ringColor = "var(--signal-victim)";
          }

          return (
            <g key={idx}>
              <motion.circle
                cx={pos.x}
                cy={pos.y}
                r="26"
                fill={fillColor}
                stroke={ringColor}
                strokeWidth="2.5"
                animate={{ stroke: ringColor }}
                transition={{ duration: 0.3 }}
              />
              <text
                x={pos.x}
                y={pos.y + 6}
                textAnchor="middle"
                fontSize="18"
                fontWeight="700"
                fontFamily="var(--font-display)"
                fill="var(--ink-bright)"
              >
                {page === null ? "·" : page}
              </text>
              {/* LED de use-bit */}
              <circle
                cx={pos.x + 18}
                cy={pos.y - 18}
                r="5"
                fill={bit === 1 ? "var(--signal-hit)" : "var(--bg-panel)"}
                stroke={bit === 1 ? "var(--signal-hit)" : "var(--line-mid)"}
                strokeWidth="1.5"
              />
              <text
                x={pos.x}
                y={pos.y + 42}
                textAnchor="middle"
                fontSize="9"
                fill="var(--ink-dim)"
                fontFamily="var(--font-mono)"
              >
                m{idx}
              </text>
            </g>
          );
        })}
      </svg>

      <div
        className="flex items-center gap-2 text-[11px] font-mono"
        style={{ color: "var(--ink-mid)" }}
      >
        <span
          className="inline-block w-2.5 h-2.5 rounded-full"
          style={{ background: "var(--signal-hit)" }}
        />
        use-bit = 1 (página usada recientemente)
        <span
          className="inline-block w-2.5 h-2.5 rounded-full ml-3"
          style={{
            background: "var(--bg-panel)",
            border: "1.5px solid var(--line-mid)",
          }}
        />
        use-bit = 0
      </div>
    </div>
  );
}
