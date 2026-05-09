/** 与 React ThemeProvider（storageKey `vite-ui-theme`）一致，在首屏渲染前应用主题类 */
export function initTheme() {
  const storageKey = 'vite-ui-theme'
  const theme = (localStorage.getItem(storageKey) as string) || 'system'
  const root = document.documentElement
  root.classList.remove('light', 'dark')
  if (theme === 'system') {
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light'
    root.classList.add(systemTheme)
  } else if (theme === 'dark' || theme === 'light') {
    root.classList.add(theme)
  } else {
    root.classList.add('light')
  }
}
