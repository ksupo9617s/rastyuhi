import { useState } from 'react'
import { Link } from 'react-router-dom'
import { EmptyShelfArt } from '../components/illustrations'
import { Field, GhostButton, PrimaryButton, TextInput } from '../components/ui'
import { useAuthState } from '../context/AuthState'

type Mode = 'login' | 'register' | 'reset'

export function AuthScreen() {
  const { configured, signIn, signUp, resetPassword } = useAuthState()
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function submit() {
    setBusy(true)
    setError(null)
    setMessage(null)
    try {
      if (!configured) {
        setError('Ключи Supabase ещё не добавлены. Можно продолжить в локальном режиме.')
        return
      }
      if (mode === 'login') {
        await signIn(email.trim(), password)
      } else if (mode === 'register') {
        await signUp(email.trim(), password, displayName.trim())
        setMessage('Проверьте почту, если проект просит подтверждение. Затем можно войти.')
      } else {
        await resetPassword(email.trim())
        setMessage('Если такая почта есть, мы отправили ссылку для нового пароля.')
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Не получилось выполнить вход')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-bg px-4 pb-8">
      <div className="safe-top pt-6 text-center">
        <p className="text-xs tracking-[0.12em] text-muted">Зелёный дом</p>
        <h1 className="mt-2 text-[28px] font-semibold">
          {mode === 'login' ? 'Вход' : mode === 'register' ? 'Регистрация' : 'Новый пароль'}
        </h1>
        <EmptyShelfArt className="mx-auto mt-2 h-28 w-40" />
      </div>

      {!configured && (
        <div className="mb-4 rounded-3xl bg-chip px-4 py-3 text-sm leading-6 text-primary">
          Supabase пока не подключён. Полка работает локально на этом устройстве, а вход станет
          доступен после ключей.
        </div>
      )}

      <div className="space-y-3 rounded-3xl bg-card p-4 shadow-[var(--shadow-card)]">
        {mode === 'register' && (
          <Field label="Имя / Никнейм">
            <TextInput
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              placeholder="Как к вам обращаться"
            />
          </Field>
        )}
        <Field label="Почта">
          <TextInput
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
          />
        </Field>
        {mode !== 'reset' && (
          <Field label="Пароль">
            <TextInput
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Не меньше 6 символов"
            />
          </Field>
        )}
        {error && <p className="text-sm text-warm">{error}</p>}
        {message && <p className="text-sm text-primary">{message}</p>}
        <PrimaryButton className="w-full" disabled={busy} onClick={() => void submit()}>
          {mode === 'login' ? 'Войти' : mode === 'register' ? 'Создать аккаунт' : 'Отправить ссылку'}
        </PrimaryButton>
      </div>

      <div className="mt-4 space-y-2">
        {mode !== 'login' && (
          <GhostButton className="w-full" onClick={() => setMode('login')}>
            Уже есть аккаунт
          </GhostButton>
        )}
        {mode !== 'register' && (
          <GhostButton className="w-full" onClick={() => setMode('register')}>
            Регистрация
          </GhostButton>
        )}
        {mode !== 'reset' && (
          <button
            type="button"
            className="w-full py-2 text-sm text-muted"
            onClick={() => setMode('reset')}
          >
            Забыли пароль?
          </button>
        )}
        {!configured && (
          <Link to="/" className="block py-2 text-center text-sm text-primary">
            Продолжить без входа
          </Link>
        )}
      </div>
    </div>
  )
}
