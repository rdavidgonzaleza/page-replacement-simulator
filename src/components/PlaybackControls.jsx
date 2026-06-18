import { Play, Pause, SkipForward, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';

export default function PlaybackControls({
  isPlaying,
  onTogglePlay,
  onStepBack,
  onStepForward,
  onReset,
  onJumpEnd,
  speed,
  onSpeedChange,
  currentStep,
  totalSteps,
  disabled,
}) {
  const btnBase =
    'flex items-center justify-center w-9 h-9 rounded-md border transition-colors disabled:opacity-30 disabled:cursor-not-allowed';

  return (
    <div className="flex flex-wrap items-center gap-3 px-4 py-3 rounded-lg" style={{ background: 'var(--bg-panel)', border: '1px solid var(--line-soft)' }}>
      <div className="flex items-center gap-1.5">
        <button
          className={btnBase}
          style={{ borderColor: 'var(--line-mid)', color: 'var(--ink-mid)' }}
          onClick={onReset}
          disabled={disabled}
          title="Reiniciar"
        >
          <RotateCcw size={15} />
        </button>
        <button
          className={btnBase}
          style={{ borderColor: 'var(--line-mid)', color: 'var(--ink-mid)' }}
          onClick={onStepBack}
          disabled={disabled || currentStep <= 0}
          title="Paso anterior"
        >
          <ChevronLeft size={16} />
        </button>
        <button
          className={btnBase}
          style={{
            borderColor: 'var(--signal-active)',
            background: 'var(--signal-active-dim)',
            color: 'var(--ink-bright)',
            width: '2.75rem',
            height: '2.75rem',
          }}
          onClick={onTogglePlay}
          disabled={disabled || currentStep >= totalSteps}
          title={isPlaying ? 'Pausar' : 'Reproducir'}
        >
          {isPlaying ? <Pause size={18} /> : <Play size={18} />}
        </button>
        <button
          className={btnBase}
          style={{ borderColor: 'var(--line-mid)', color: 'var(--ink-mid)' }}
          onClick={onStepForward}
          disabled={disabled || currentStep >= totalSteps}
          title="Paso siguiente"
        >
          <ChevronRight size={16} />
        </button>
        <button
          className={btnBase}
          style={{ borderColor: 'var(--line-mid)', color: 'var(--ink-mid)' }}
          onClick={onJumpEnd}
          disabled={disabled || currentStep >= totalSteps}
          title="Ir al final"
        >
          <SkipForward size={15} />
        </button>
      </div>

      <div className="flex items-center gap-2 ml-1">
        <span className="text-[11px] font-mono" style={{ color: 'var(--ink-dim)' }}>
          {Math.min(currentStep, totalSteps)}/{totalSteps}
        </span>
        <div className="w-32 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-inset)' }}>
          <div
            className="h-full rounded-full transition-all duration-200"
            style={{
              width: `${totalSteps ? (Math.min(currentStep, totalSteps) / totalSteps) * 100 : 0}%`,
              background: 'var(--signal-active)',
            }}
          />
        </div>
      </div>

      <div className="flex items-center gap-2 ml-auto">
        <span className="text-[11px] font-mono" style={{ color: 'var(--ink-dim)' }}>velocidad</span>
        <input
          type="range"
          min="0.5"
          max="3"
          step="0.5"
          value={speed}
          onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
          className="w-20 accent-current"
          style={{ accentColor: 'var(--signal-active)' }}
        />
        <span className="text-[11px] font-mono w-8" style={{ color: 'var(--ink-mid)' }}>{speed}x</span>
      </div>
    </div>
  );
}
