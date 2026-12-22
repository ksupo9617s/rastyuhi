import type { UiPrefs } from '../types'

const PREFS_KEY = 'rastyuhi.ui'

const DEFAULT_PREFS: UiPrefs = {
  shelfView: 'grid',
}

export function readLocalPrefs(): UiPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY)
    if (!raw) return DEFAULT_PREFS
    const parsed = JSON.parse(raw) as Partial<UiPrefs>
    return {
      shelfView: parsed.shelfView === 'list' ? 'list' : 'grid',
    }
  } catch {
    return DEFAULT_PREFS
  }
}

export function writeLocalPrefs(prefs: UiPrefs): void {
  localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
}
