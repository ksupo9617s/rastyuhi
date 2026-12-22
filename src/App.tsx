import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Layout } from './components/Layout'
import { AppStateProvider, useAppState } from './context/AppState'
import { AuthStateProvider, useAuthState } from './context/AuthState'
import { AuthScreen } from './screens/AuthScreen'
import { ChatScreen } from './screens/ChatScreen'
import { GuideDetailScreen } from './screens/GuideDetailScreen'
import { GuideScreen } from './screens/GuideScreen'
import { PlantDetailScreen } from './screens/PlantDetailScreen'
import { PlantFormScreen } from './screens/PlantFormScreen'
import { ProfileScreen } from './screens/ProfileScreen'
import { ShelfScreen } from './screens/ShelfScreen'
import { TodayScreen } from './screens/TodayScreen'

export default function App() {
  return (
    <AuthStateProvider>
      <AppStateProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AppStateProvider>
    </AuthStateProvider>
  )
}

function ScrollToTop() {
  const location = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])
  return null
}

function AppRoutes() {
  const { ready: authReady, configured, session, profile } = useAuthState()
  const { ready, error } = useAppState()
  const location = useLocation()

  if (!authReady || !ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-bg text-muted">
        Загружаю Зелёный дом…
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-bg px-6 text-center text-warm">
        {error}
      </div>
    )
  }

  if (profile?.isBanned) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-bg px-6 text-center text-warm">
        Доступ к аккаунту закрыт.
      </div>
    )
  }

  if (configured && !session && location.pathname !== '/auth') {
    return <Navigate to="/auth" replace />
  }

  if (configured && session && location.pathname === '/auth') {
    return <Navigate to="/" replace />
  }

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/auth" element={<AuthScreen />} />
        <Route path="/profile" element={<ProfileScreen />} />
        <Route element={<Layout />}>
          <Route path="/" element={<ShelfScreen />} />
          <Route path="/today" element={<TodayScreen />} />
          <Route path="/guide" element={<GuideScreen />} />
          <Route path="/guide/:id" element={<GuideDetailScreen />} />
          <Route path="/chat" element={<ChatScreen />} />
        </Route>
        <Route path="/plants/new" element={<PlantFormScreen />} />
        <Route path="/plants/:id" element={<PlantDetailScreen />} />
        <Route path="/plants/:id/edit" element={<PlantFormScreen />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
