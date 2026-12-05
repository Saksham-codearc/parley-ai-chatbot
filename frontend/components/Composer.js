import { useEffect, useRef } from 'react';

export default function Composer({ value, onChange, onSend, disabled, sending, category }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    ref.current.style.height = 'auto';
    ref.current.style.height = `${Math.min(ref.current.scrollHeight, 160)}px`;
  }, [value]);

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      onSend();
    }
  };

  return (
    <div className="border-t border-ink/20 bg-surface/80 p-4 backdrop-blur">
      <div className="border border-ink bg-panel shadow-hard">
        <textarea
          ref={ref}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          maxLength={2000}
          placeholder="Write a message..."
          className="max-h-40 min-h-[54px] w-full resize-none bg-transparent px-4 py-4 text-sm leading-6 text-ink outline-none placeholder:text-muted"
        />
        <div className="flex items-center justify-between gap-3 border-t border-ink/20 px-3 py-2">
          <div className="flex items-center gap-3">
            <span className="label hidden sm:inline">Enter to send / Shift + Enter for a line</span>
            <span className="label text-ember">{category}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
              {value.length}/2000
            </span>
            <button
              type="button"
              onClick={onSend}
              disabled={disabled || !value.trim()}
              className="inline-flex items-center gap-2 border border-ink bg-ember px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-night shadow-hard-sm transition-all hover:-translate-y-px hover:shadow-hard active:translate-y-0 active:shadow-none disabled:pointer-events-none disabled:opacity-40"
            >
              {sending ? 'Sending' : 'Send'}
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
