import { Shuffle } from 'lucide-react';

export default function ConfigPanel({
  referenceText,
  onReferenceTextChange,
  frameCount,
  onFrameCountChange,
  onRandomize,
  onApply,
  error,
}) {
  return (
    <div
      className="flex flex-col gap-4 p-4 rounded-lg"
      style={{ background: 'var(--bg-panel)', border: '1px solid var(--line-soft)' }}
    >
      <div className="flex flex-col gap-1.5">
        <label className="text-[11px] uppercase tracking-widest font-mono" style={{ color: 'var(--ink-dim)' }}>
          Cadena de referencia de páginas
        </label>
        <textarea
          value={referenceText}
          onChange={(e) => onReferenceTextChange(e.target.value)}
          placeholder="ej: 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5"
          rows={2}
          className="w-full resize-none rounded-md px-3 py-2 text-sm font-mono outline-none"
          style={{
            background: 'var(--bg-inset)',
            border: `1px solid ${error ? 'var(--signal-fault)' : 'var(--line-mid)'}`,
            color: 'var(--ink-bright)',
          }}
        />
        {error && (
          <span className="text-[11px] font-mono" style={{ color: 'var(--signal-fault)' }}>
            {error}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] uppercase tracking-widest font-mono" style={{ color: 'var(--ink-dim)' }}>
            Marcos de memoria
          </label>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min="2"
              max="6"
              value={frameCount}
              onChange={(e) => onFrameCountChange(parseInt(e.target.value, 10))}
              style={{ accentColor: 'var(--signal-active)' }}
              className="w-32"
            />
            <span
              className="text-sm font-bold font-mono w-6 text-center"
              style={{ color: 'var(--ink-bright)' }}
            >
              {frameCount}
            </span>
          </div>
        </div>

        <button
          onClick={onRandomize}
          className="flex items-center gap-1.5 text-[12px] px-3 py-2 rounded-md border transition-colors"
          style={{ borderColor: 'var(--line-mid)', color: 'var(--ink-mid)' }}
        >
          <Shuffle size={13} /> Aleatoria
        </button>

        <button
          onClick={onApply}
          className="ml-auto px-4 py-2 rounded-md text-sm font-semibold transition-colors"
          style={{ background: 'var(--signal-active)', color: 'var(--bg-void)' }}
        >
          Ejecutar simulación
        </button>
      </div>
    </div>
  );
}
