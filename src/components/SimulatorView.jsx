import { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ALGORITHMS, runSimulation } from "../engine/index.js";
import ReferenceTape from "./ReferenceTape.jsx";
import PlaybackControls from "./PlaybackControls.jsx";
import StatsPanel from "./StatsPanel.jsx";
import LFUVisualizer from "./algorithms/LFUVisualizer.jsx";
import ClockVisualizer from "./algorithms/ClockVisualizer.jsx";
import AgingVisualizer from "./algorithms/AgingVisualizer.jsx";

const VISUALIZERS = {
  lfu: LFUVisualizer,
  clock: ClockVisualizer,
  aging: AgingVisualizer,
};

export default function SimulatorView({
  algorithmId,
  referenceString,
  frameCount,
}) {
  const result = useMemo(
    () => runSimulation(algorithmId, referenceString, frameCount),
    [algorithmId, referenceString, frameCount],
  );
  const { history, stats } = result;
  const algo = ALGORITHMS[algorithmId];
  const Visualizer = VISUALIZERS[algorithmId];

  // currentStep representa cuántos pasos ya se han "consumido" (0 = nada procesado aún)
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setCurrentStep((prev) => {
          if (prev >= history.length) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1100 / speed);
    }
    return () => clearInterval(intervalRef.current);
  }, [isPlaying, speed, history.length]);

  const currentFrameState = currentStep > 0 ? history[currentStep - 1] : null;

  // Estadísticas acumuladas hasta el paso actual (no las del total)
  const processedSoFar = history.slice(0, currentStep);
  const hitsSoFar = processedSoFar.filter((h) => h.isHit).length;
  const faultsSoFar = processedSoFar.length - hitsSoFar;

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Cabecera del algoritmo activo */}
      <div className="flex items-center gap-3">
        <span
          className="w-2.5 h-2.5 rounded-full"
          style={{
            background: algo.color,
            boxShadow: `0 0 12px ${algo.color}`,
          }}
        />
        <h2
          className="text-xl font-bold"
          style={{ color: "var(--ink-bright)" }}
        >
          {algo.name}{" "}
          <span
            style={{ color: "var(--ink-dim)" }}
            className="font-mono text-sm font-normal"
          >
            — {algo.fullName}
          </span>
        </h2>
      </div>

      {/* Cinta de referencia */}
      <div>
        <span
          className="text-[11px] uppercase tracking-widest font-mono block mb-2"
          style={{ color: "var(--ink-dim)" }}
        >
          Cadena de referencia<br></br>
        </span>
        <ReferenceTape
          referenceString={referenceString}
          currentStep={currentStep}
          history={history}
        />
      </div>

      {/* Controles de reproducción */}
      <PlaybackControls
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onStepBack={() => setCurrentStep((s) => Math.max(0, s - 1))}
        onStepForward={() =>
          setCurrentStep((s) => Math.min(history.length, s + 1))
        }
        onReset={() => {
          setCurrentStep(0);
          setIsPlaying(false);
        }}
        onJumpEnd={() => {
          setCurrentStep(history.length);
          setIsPlaying(false);
        }}
        speed={speed}
        onSpeedChange={setSpeed}
        currentStep={currentStep}
        totalSteps={history.length}
      />

      {/* Estadísticas en vivo */}
      <StatsPanel
        hits={hitsSoFar}
        faults={faultsSoFar}
        totalProcessed={processedSoFar.length}
      />

      {/* Visualización central específica del algoritmo */}
      <div
        className="tech-grid-bg flex items-center justify-center rounded-xl py-10 px-4 min-h-[260px]"
        style={{
          background: "var(--bg-void)",
          border: "1px solid var(--line-soft)",
        }}
      >
        <AnimatePresence mode="wait">
          {currentStep === 0 ? (
            <motion.p
              key="empty-state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-sm font-mono text-center"
              style={{ color: "var(--ink-dim)" }}
            >
              Presiona reproducir o avanza un paso para iniciar la simulación.
            </motion.p>
          ) : (
            <motion.div
              key="visualizer"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Visualizer
                currentFrameState={currentFrameState}
                frameCount={frameCount}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Detalle textual del paso actual */}
      <div className="min-h-[1.5rem]">
        <AnimatePresence mode="wait">
          {currentFrameState && (
            <motion.p
              key={currentStep}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-[13px] font-mono text-center"
              style={{
                color: currentFrameState.isHit
                  ? "var(--signal-hit)"
                  : "var(--signal-fault)",
              }}
            >
              Paso {currentStep}: referencia a página{" "}
              <strong>{currentFrameState.page}</strong> →{" "}
              {currentFrameState.isHit
                ? "ACIERTO (ya estaba en memoria)"
                : currentFrameState.victimPage !== null
                  ? `FALLO — se expulsa la página ${currentFrameState.victimPage} del marco ${currentFrameState.victimIndex}`
                  : `FALLO — se carga en un marco libre (${currentFrameState.targetIndex})`}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Resumen final */}
      {currentStep >= history.length && history.length > 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-3 rounded-lg font-mono text-sm"
          style={{
            background: "var(--bg-raised)",
            border: "1px solid var(--line-mid)",
            color: "var(--ink-bright)",
          }}
        >
          Simulación completa — {stats.hits} aciertos, {stats.faults} fallos de
          página ({(stats.faultRate * 100).toFixed(1)}% tasa de fallos)
        </motion.div>
      )}
    </div>
  );
}
