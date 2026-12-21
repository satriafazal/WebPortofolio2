export function isDarkActive() {
  if (typeof document === 'undefined') return false
  return document.documentElement.classList.contains('dark')
}

export function applyThemeClass(dark) {
  if (typeof document === 'undefined') return
  document.documentElement.classList.toggle('dark', Boolean(dark))
}

export function initTheme() {
  if (typeof window === 'undefined') return false
  const saved = window.localStorage.getItem('theme')
  const prefersDark = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)').matches
    : false
  const nextDark = saved === 'dark' || (!saved && prefersDark)
  applyThemeClass(nextDark)
  return nextDark
}

export function toggleTheme() {
  const nextDark = !isDarkActive()
  applyThemeClass(nextDark)
  if (typeof window !== 'undefined') {
    window.localStorage.setItem('theme', nextDark ? 'dark' : 'light')
  }
  return nextDark
}
