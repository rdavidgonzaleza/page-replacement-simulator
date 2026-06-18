import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cpu, LayoutGrid, GitCompareArrows } from "lucide-react";
import AlgorithmSelector from "./components/AlgorithmSelector.jsx";
import ConfigPanel from "./components/ConfigPanel.jsx";
import SimulatorView from "./components/SimulatorView.jsx";
import ComparisonView from "./components/ComparisonView.jsx";
import {
  generateRandomReferenceString,
  parseReferenceString,
} from "./engine/index.js";

const DEFAULT_REFERENCE = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];

export default function App() {
  const [algorithmId, setAlgorithmId] = useState("clock");
  const [frameCount, setFrameCount] = useState(3);
  const [referenceString, setReferenceString] = useState(DEFAULT_REFERENCE);
  const [referenceText, setReferenceText] = useState(
    DEFAULT_REFERENCE.join(", "),
  );
  const [error, setError] = useState("");
  const [view, setView] = useState("simulate"); // 'simulate' | 'compare'

  function handleApply() {
    const parsed = parseReferenceString(referenceText);
    if (parsed.length === 0) {
      setError("Ingresa al menos un número de página válido.");
      return;
    }
    if (parsed.length > 40) {
      setError("Máximo 40 referencias para mantener la animación legible.");
      return;
    }
    setError("");
    setReferenceString(parsed);
  }

  function handleRandomize() {
    const fresh = generateRandomReferenceString(14, 5);
    setReferenceText(fresh.join(", "));
    setReferenceString(fresh);
    setError("");
  }

  return (
    <div className="min-h-screen tech-grid-bg">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-7">
        {/* Encabezado */}
        <header className="flex flex-col gap-2">
          <div className="flex items-center gap-2.5">
            <div
              className="flex items-center justify-center w-9 h-9 rounded-md"
              style={{
                background: "var(--bg-panel)",
                border: "1px solid var(--line-mid)",
              }}
            >
              <Cpu size={18} style={{ color: "var(--signal-active)" }} />
            </div>
            <h1
              className="text-2xl font-bold font-display"
              style={{ color: "var(--ink-bright)" }}
            >
              Simulador de Reemplazo de Páginas
            </h1>
          </div>
          <p
            className="text-[13px] font-mono ml-[2.875rem]"
            style={{ color: "var(--ink-dim)" }}
          >
            LFU · Clock (Second Chance) · Aging — gestión de memoria virtual
          </p>
        </header>

        {/* Selector de algoritmo */}
        <AlgorithmSelector selected={algorithmId} onSelect={setAlgorithmId} />

        {/* Configuración */}
        <ConfigPanel
          referenceText={referenceText}
          onReferenceTextChange={setReferenceText}
          frameCount={frameCount}
          onFrameCountChange={setFrameCount}
          onRandomize={handleRandomize}
          onApply={handleApply}
          error={error}
        />

        {/* Tabs de vista */}
        <div className="flex items-center gap-2">
          {[
            { id: "simulate", label: "Simulación", icon: LayoutGrid },
            { id: "compare", label: "Comparar los 3", icon: GitCompareArrows },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = view === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setView(tab.id)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-md text-[12px] font-mono transition-colors"
                style={{
                  background: active ? "var(--bg-raised)" : "transparent",
                  color: active ? "var(--ink-bright)" : "var(--ink-dim)",
                  border: `1px solid ${active ? "var(--line-mid)" : "transparent"}`,
                }}
              >
                <Icon size={13} /> {tab.label}
              </button>
            );
          })}
        </div>

        {/* Contenido principal */}
        <AnimatePresence mode="wait">
          {view === "simulate" ? (
            <motion.div
              key="simulate"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <SimulatorView
                key={`${algorithmId}-${referenceString.join("-")}-${frameCount}`}
                algorithmId={algorithmId}
                referenceString={referenceString}
                frameCount={frameCount}
              />
            </motion.div>
          ) : (
            <motion.div
              key="compare"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <ComparisonView
                referenceString={referenceString}
                frameCount={frameCount}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <footer
          className="text-center text-[11px] font-mono pt-4 pb-2"
          style={{ color: "var(--ink-dim)" }}
        >
          Si lees esto, pasame dinero a mi nequi 3246074227
        </footer>
      </div>
    </div>
  );
}
