import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { QrCode } from 'lucide-react'
import { QRCodeCanvas } from 'qrcode.react'
import { fetchPatients } from '../lib/api'
import { useSessionStore } from '../store/useSessionStore'
import type { Patient } from '../types'

const fallbackPatients: Patient[] = [
  {
    id: 'offline-1',
    expedienteId: 'OFF-001',
    fullName: 'Paciente offline',
    age: 0,
    diagnosis: 'Sin conectividad',
    location: 'Sin asignar',
    allergies: ['N/A'],
    contact: 'N/A'
  }
]

export function DashboardPage() {
  const token = useSessionStore((state) => state.token)
  const [items, setItems] = useState<Patient[]>([])
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')
  const [showQr, setShowQr] = useState<string | null>(null)

  useEffect(() => {
    if (!token) return

    fetchPatients(token)
      .then((patients) => setItems(patients))
      .catch(() => {
        setItems(fallbackPatients)
        setError('No hay conexion con API. Mostrando modo local.')
      })
  }, [token])

  const filtered = useMemo(() => {
    if (!query.trim()) return items
    const low = query.toLowerCase()
    return items.filter((item) => item.fullName.toLowerCase().includes(low) || item.expedienteId.toLowerCase().includes(low))
  }, [items, query])

  const quickPatientId = filtered[0]?.id

  return (
    <main className="page-shell">
      <header className="dashboard-head">
        <div>
          <h2>Pacientes activos</h2>
          <p>Vista por turno. Toca un paciente para abrir su expediente.</p>
        </div>
        <input
          className="search-input"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por nombre o expediente"
        />
      </header>

      {error ? <p className="error-text">{error}</p> : null}

      <section className="card-list">
        {filtered.map((patient) => (
          <article key={patient.id} className="patient-card">
            <div>
              <h3>{patient.fullName}</h3>
              <p>
                {patient.age} anos | {patient.location}
              </p>
              <p>{patient.diagnosis}</p>
              <small>{patient.expedienteId}</small>
            </div>
            <div className="card-actions">
              <Link className="primary-btn" to={`/expediente/${patient.id}`}>
                Ver expediente
              </Link>
              <Link className="secondary-btn" to={`/nota/${patient.id}?type=evolucion`}>
                Nota rapida
              </Link>
              <button className="secondary-btn icon-btn" type="button" onClick={() => setShowQr(patient.id)}>
                <QrCode size={20} />
                QR
              </button>
            </div>
            {showQr === patient.id ? (
              <div className="qr-box">
                <QRCodeCanvas value={patient.expedienteId} size={112} />
              </div>
            ) : null}
          </article>
        ))}
      </section>

      {quickPatientId ? (
        <Link to={`/nota/${quickPatientId}?type=evolucion`} className="fab-btn">
          + Nueva nota
        </Link>
      ) : null}
    </main>
  )
}
