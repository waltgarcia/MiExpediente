import { useEffect } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import { DashboardPage } from './pages/DashboardPage'
import { LoginPage } from './pages/LoginPage'
import { NoteEditorPage } from './pages/NoteEditorPage'
import { RecordPage } from './pages/RecordPage'
import { ConsentPage } from './pages/ConsentPage'
import { QualityPage } from './pages/QualityPage'
import { SyncQueueChip } from './components/SyncQueueChip'
import { useSessionStore } from './store/useSessionStore'
import { syncPendingQueue } from './lib/sync'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = useSessionStore((state) => state.token)
  return token ? <>{children}</> : <Navigate to="/login" replace />
}

function AppShell() {
  const { token, user, logout, markActivity, lastActivityAt } = useSessionStore()

  useEffect(() => {
    if (!token) return

    const onActivity = () => markActivity()
    window.addEventListener('pointerdown', onActivity)
    window.addEventListener('keydown', onActivity)

    const timer = window.setInterval(() => {
      const diff = Date.now() - lastActivityAt
      if (diff > 10 * 60 * 1000) {
        logout()
      }
    }, 10_000)

    return () => {
      window.removeEventListener('pointerdown', onActivity)
      window.removeEventListener('keydown', onActivity)
      window.clearInterval(timer)
    }
  }, [token, lastActivityAt, logout, markActivity])

  useEffect(() => {
    if (!token) return
    void syncPendingQueue(token)
  }, [token])

  return (
    <div className="app-layout">
      {token ? (
        <header className="topbar">
          <div>
            <h1>MiExpediente</h1>
            <p>
              {user?.fullName} | {user?.role}
            </p>
          </div>
          <nav className="topnav">
            <Link to="/">Dashboard</Link>
            <Link to="/consentimiento">Consentimiento</Link>
            <Link to="/calidad">Calidad NOM</Link>
            <button type="button" className="secondary-btn" onClick={logout}>
              Cerrar sesion
            </button>
          </nav>
          <SyncQueueChip />
        </header>
      ) : null}

      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/expediente/:patientId"
          element={
            <ProtectedRoute>
              <RecordPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/nota/:patientId"
          element={
            <ProtectedRoute>
              <NoteEditorPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/consentimiento"
          element={
            <ProtectedRoute>
              <ConsentPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/calidad"
          element={
            <ProtectedRoute>
              <QualityPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  )
}
