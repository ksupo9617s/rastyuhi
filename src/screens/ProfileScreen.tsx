import { ArrowLeft } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Field, GhostButton, PrimaryButton, Screen, TextArea, TextInput } from '../components/ui'
import { useAppState } from '../context/AppState'
import { useAuthState } from '../context/AuthState'

export function ProfileScreen() {
  const navigate = useNavigate()
  const { repo } = useAppState()
  const { configured, localMode, profile, session, saveProfile, signOut } = useAuthState()
  const [displayName, setDisplayName] = useState(profile?.displayName ?? '')
  const [bio, setBio] = useState(profile?.bio ?? '')
  const [stats, setStats] = useState({ plantCount: 0, completedCount: 0 })
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setDisplayName(profile?.displayName ?? '')
    setBio(profile?.bio ?? '')
  }, [profile])

  useEffect(() => {
    void repo.getStats().then(setStats).catch(() => setStats({ plantCount: 0, completedCount: 0 }))
  }, [repo])

  async function save() {
    setError(null)
    setMessage(null)
    try {
      await saveProfile(displayName.trim(), bio.trim())
      setMessage('Профиль сохранён')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Не удалось сохранить профиль')
    }
  }

  return (
    <div className="mx-auto min-h-dvh w-full max-w-lg bg-bg">
      <header className="safe-top px-4 pb-3">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="pressable mb-3 inline-flex items-center gap-2 text-sm text-primary"
        >
          <ArrowLeft size={16} />
          На полку
        </button>
        <p className="text-xs tracking-[0.12em] text-muted">Зелёный дом</p>
        <h1 className="text-[28px] font-semibold">Личный кабинет</h1>
      </header>

      <Screen>
        <div className="mb-4 grid grid-cols-2 gap-3">
          <Stat label="Растений на полке" value={String(stats.plantCount)} />
          <Stat label="Выполнено дел" value={String(stats.completedCount)} />
        </div>

        {localMode && (
          <div className="mb-4 rounded-3xl bg-chip px-4 py-3 text-sm leading-6 text-primary">
            {configured
              ? 'Вы не вошли. Сейчас полка хранится только на этом устройстве.'
              : 'Ключи Supabase не заданы, поэтому кабинет работает в локальном режиме.'}
          </div>
        )}

        {session ? (
          <div className="space-y-3">
            <Field label="Имя / Никнейм">
              <TextInput value={displayName} onChange={(event) => setDisplayName(event.target.value)} />
            </Field>
            <Field label="Коротко о себе">
              <TextArea value={bio} onChange={(event) => setBio(event.target.value)} />
            </Field>
            {error && <p className="text-sm text-warm">{error}</p>}
            {message && <p className="text-sm text-primary">{message}</p>}
            <PrimaryButton className="w-full" onClick={() => void save()}>
              Сохранить
            </PrimaryButton>
            <GhostButton
              className="w-full"
              onClick={() => {
                void signOut().then(() => navigate('/auth'))
              }}
            >
              Выйти
            </GhostButton>
          </div>
        ) : (
          <Link to="/auth">
            <PrimaryButton className="w-full">Войти или зарегистрироваться</PrimaryButton>
          </Link>
        )}
      </Screen>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl bg-card p-4 shadow-[var(--shadow-card)]">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </div>
  )
}
