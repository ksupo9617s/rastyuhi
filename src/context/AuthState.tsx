import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Session } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { createPlantRepository, SupabasePlantRepository, type PlantRepository } from '../storage'
import type { Profile } from '../types'

interface AuthStateValue {
  configured: boolean
  ready: boolean
  session: Session | null
  profile: Profile | null
  localMode: boolean
  repo: PlantRepository
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, displayName: string) => Promise<void>
  resetPassword: (email: string) => Promise<void>
  updatePassword: (password: string) => Promise<void>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
  saveProfile: (displayName: string, bio: string) => Promise<void>
}

const AuthStateContext = createContext<AuthStateValue | null>(null)

export function AuthStateProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(!isSupabaseConfigured)
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const localMode = !isSupabaseConfigured || !session

  const repo = useMemo(
    () => createPlantRepository(isSupabaseConfigured ? session?.user.id : null),
    [session?.user.id],
  )

  const refreshProfile = useCallback(async () => {
    if (!(repo instanceof SupabasePlantRepository)) {
      setProfile(null)
      return
    }
    const next = await repo.getProfile()
    setProfile(next)
  }, [repo])

  useEffect(() => {
    if (!supabase) return
    let cancelled = false
    void supabase.auth.getSession().then(({ data }) => {
      if (!cancelled) {
        setSession(data.session)
        setReady(true)
      }
    })
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next)
    })
    return () => {
      cancelled = true
      data.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!session) {
      setProfile(null)
      return
    }
    void refreshProfile().catch(() => setProfile(null))
  }, [session, refreshProfile])

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) throw new Error('Сначала добавьте ключи Supabase')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw new Error(translateAuthError(error.message))
  }, [])

  const signUp = useCallback(async (email: string, password: string, displayName: string) => {
    if (!supabase) throw new Error('Сначала добавьте ключи Supabase')
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { display_name: displayName } },
    })
    if (error) throw new Error(translateAuthError(error.message))
  }, [])

  const resetPassword = useCallback(async (email: string) => {
    if (!supabase) throw new Error('Сначала добавьте ключи Supabase')
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin,
    })
    if (error) throw new Error(translateAuthError(error.message))
  }, [])

  const updatePassword = useCallback(async (password: string) => {
    if (!supabase) throw new Error('Сначала добавьте ключи Supabase')
    const { error } = await supabase.auth.updateUser({ password })
    if (error) throw new Error(translateAuthError(error.message))
  }, [])

  const signOut = useCallback(async () => {
    if (!supabase) return
    const { error } = await supabase.auth.signOut()
    if (error) throw new Error(translateAuthError(error.message))
  }, [])

  const saveProfile = useCallback(
    async (displayName: string, bio: string) => {
      if (!(repo instanceof SupabasePlantRepository)) {
        throw new Error('Профиль доступен после входа')
      }
      await repo.updateProfile(displayName, bio)
      await refreshProfile()
    },
    [repo, refreshProfile],
  )

  const value = useMemo(
    () => ({
      configured: isSupabaseConfigured,
      ready,
      session,
      profile,
      localMode,
      repo,
      signIn,
      signUp,
      resetPassword,
      updatePassword,
      signOut,
      refreshProfile,
      saveProfile,
    }),
    [
      ready,
      session,
      profile,
      localMode,
      repo,
      signIn,
      signUp,
      resetPassword,
      updatePassword,
      signOut,
      refreshProfile,
      saveProfile,
    ],
  )

  return <AuthStateContext.Provider value={value}>{children}</AuthStateContext.Provider>
}

export function useAuthState(): AuthStateValue {
  const value = useContext(AuthStateContext)
  if (!value) throw new Error('useAuthState must be used within AuthStateProvider')
  return value
}

function translateAuthError(message: string): string {
  const lower = message.toLowerCase()
  if (lower.includes('invalid login')) return 'Неверная почта или пароль'
  if (lower.includes('already registered')) return 'Такая почта уже зарегистрирована'
  if (lower.includes('password')) return 'Пароль слишком короткий или не подходит'
  if (lower.includes('email')) return 'Проверьте адрес почты'
  return message
}
