const THEME_KEY = 'parley_theme';

export function applyTheme(theme = 'dawn') {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', theme === 'midnight');
  localStorage.setItem(THEME_KEY, theme);
}

export function savedTheme() {
  if (typeof window === 'undefined') return 'dawn';
  return localStorage.getItem(THEME_KEY) || 'dawn';
}
