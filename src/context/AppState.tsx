import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useAuthState } from './AuthState'
import type { PlantRepository } from '../storage'
import type { Plant, Reminder, UiPrefs } from '../types'

interface AppStateValue {
  ready: boolean
  error: string | null
  plants: Plant[]
  reminders: Reminder[]
  prefs: UiPrefs
  hasDemo: boolean
  repo: PlantRepository
  refresh: () => Promise<void>
  setShelfView: (view: UiPrefs['shelfView']) => Promise<void>
}

const AppStateContext = createContext<AppStateValue | null>(null)

export function AppStateProvider({ children }: { children: ReactNode }) {
  const { repo, localMode, session, configured } = useAuthState()
  const [ready, setReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [plants, setPlants] = useState<Plant[]>([])
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [prefs, setPrefs] = useState<UiPrefs>({ shelfView: 'grid' })
  const [hasDemo, setHasDemo] = useState(false)

  const refresh = useCallback(async () => {
    const [nextPlants, nextReminders, nextPrefs, demo] = await Promise.all([
      repo.listPlants(),
      repo.listReminders(),
      repo.getPrefs(),
      repo.hasDemo(),
    ])
    setPlants(nextPlants)
    setReminders(nextReminders)
    setPrefs(nextPrefs)
    setHasDemo(demo)
  }, [repo])

  useEffect(() => {
    let cancelled = false
    setReady(false)
    setError(null)
    if (configured && !session) {
      setPlants([])
      setReminders([])
      setReady(true)
      return
    }
    ;(async () => {
      try {
        await repo.init()
        await repo.seedDemoIfNeeded()
        if (!cancelled) {
          await refresh()
          setReady(true)
        }
      } catch (cause) {
        if (!cancelled) {
          setError(cause instanceof Error ? cause.message : 'Не удалось открыть данные')
          setReady(true)
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [repo, refresh, configured, session, localMode])

  const setShelfView = useCallback(
    async (view: UiPrefs['shelfView']) => {
      const next = { ...prefs, shelfView: view }
      await repo.setPrefs(next)
      setPrefs(next)
    },
    [prefs, repo],
  )

  const value = useMemo(
    () => ({
      ready,
      error,
      plants,
      reminders,
      prefs,
      hasDemo,
      repo,
      refresh,
      setShelfView,
    }),
    [ready, error, plants, reminders, prefs, hasDemo, repo, refresh, setShelfView],
  )

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

export function useAppState(): AppStateValue {
  const value = useContext(AppStateContext)
  if (!value) {
    throw new Error('useAppState must be used within AppStateProvider')
  }
  return value
}
