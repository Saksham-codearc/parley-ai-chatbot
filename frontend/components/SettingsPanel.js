import { useState } from 'react';

const themes = [
  { value: 'dawn', name: 'Dawn', note: 'Warm paper' },
  { value: 'midnight', name: 'Midnight', note: 'Low light' }
];

const categories = [
  { value: 'casual', name: 'Casual', note: 'Relaxed and direct' },
  { value: 'professional', name: 'Professional', note: 'Clear and structured' },
  { value: 'creative', name: 'Creative', note: 'Expressive and loose' }
];

export default function SettingsPanel({ user, onClose, onSave }) {
  const [botName, setBotName] = useState(user.preferences?.botName || 'Echo');
  const [theme, setTheme] = useState(user.preferences?.theme || 'dawn');
  const [category, setCategory] = useState(user.preferences?.category || 'casual');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSave({ botName, theme, category });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        onClick={onClose}
        className="absolute inset-0 bg-ink/50 backdrop-blur-sm"
        aria-label="Close settings"
      />

      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto border border-ink bg-panel shadow-hard-lg">
        <div className="flex items-start justify-between border-b border-ink p-5">
          <div>
            <p className="label mb-1">Personalization</p>
            <h2 className="font-display text-3xl font-semibold leading-none">Tune your desk.</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center border border-ink font-mono text-sm hover:bg-ink hover:text-surface"
            aria-label="Close settings"
          >
            ×
          </button>
        </div>

        <form onSubmit={submit} className="space-y-6 p-5">
          <label className="block">
            <span className="label mb-2 block">Assistant name</span>
            <input
              value={botName}
              onChange={(event) => setBotName(event.target.value)}
              maxLength={24}
              className="field"
              placeholder="Echo"
              required
            />
          </label>

          <div>
            <span className="label mb-2 block">Theme mode</span>
            <div className="grid grid-cols-2 gap-3">
              {themes.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setTheme(item.value)}
                  className={`flex items-center gap-3 border border-ink p-3 text-left transition-colors ${
                    theme === item.value ? 'bg-acid text-night' : 'bg-surface hover:bg-panel'
                  }`}
                >
                  <span
                    className={`h-8 w-8 border border-ink ${
                      item.value === 'dawn' ? 'bg-[#f3efe6]' : 'bg-[#121110]'
                    }`}
                  />
                  <span>
                    <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.12em]">
                      {item.name}
                    </span>
                    <span className="block text-[11px] opacity-70">{item.note}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="label mb-2 block">Conversation tone</span>
            <div className="space-y-2">
              {categories.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setCategory(item.value)}
                  className={`flex w-full items-center justify-between border border-ink px-3 py-2.5 text-left transition-colors ${
                    category === item.value ? 'bg-acid text-night' : 'bg-surface hover:bg-panel'
                  }`}
                >
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em]">
                    {item.name}
                  </span>
                  <span className="text-[11px] opacity-70">{item.note}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="border border-ink bg-surface p-3">
            <p className="label mb-2">Preview</p>
            <div className="flex items-start gap-2">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center border border-ink bg-ember font-mono text-[9px] font-bold text-night">
                AI
              </div>
              <div className="border border-ink bg-panel px-3 py-2 text-xs leading-5">
                Hi, I&apos;m {botName || 'your assistant'}. What are we working on?
              </div>
            </div>
          </div>

          {error && (
            <div className="border border-ember bg-ember/10 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ember">
              {error}
            </div>
          )}

          <div className="flex gap-2">
            <button type="submit" className="btn-primary flex-1" disabled={saving}>
              {saving ? 'Saving...' : 'Save changes'}
            </button>
            <button type="button" onClick={onClose} className="btn-ghost">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
