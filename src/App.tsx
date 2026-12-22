import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Layout } from './components/Layout'
import { AppStateProvider, useAppState } from './context/AppState'
import { ChatScreen } from './screens/ChatScreen'
import { GuideDetailScreen } from './screens/GuideDetailScreen'
import { GuideScreen } from './screens/GuideScreen'
import { PlantDetailScreen } from './screens/PlantDetailScreen'
import { PlantFormScreen } from './screens/PlantFormScreen'
import { ShelfScreen } from './screens/ShelfScreen'
import { TodayScreen } from './screens/TodayScreen'

export default function App() {
  return (
    <AppStateProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppStateProvider>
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
  const { ready, error } = useAppState()

  if (error) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-bg px-6 text-center text-warm">
        {error}
      </div>
    )
  }

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-bg text-muted">
        Загружаю полку…
      </div>
    )
  }

  return (
    <>
      <ScrollToTop />
      <Routes>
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
