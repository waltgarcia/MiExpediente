import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import dayjs from 'dayjs'
import { fetchNotes, fetchRecord } from '../lib/api'
import { SwipeTabs } from '../components/SwipeTabs'
import { useSessionStore } from '../store/useSessionStore'
import type { ClinicalNote } from '../types'

const tabItems = [
  { id: 'datos', label: 'Datos' },
  { id: 'historia', label: 'Historia' },
  { id: 'notas', label: 'Notas' },
  { id: 'procedimientos', label: 'Procedimientos' },
  { id: 'enfermeria', label: 'Enfermeria' },
  { id: 'estudios', label: 'Estudios' },
  { id: 'documentos', label: 'Documentos' }
]

export function RecordPage() {
  const { patientId = '' } = useParams()
  const token = useSessionStore((state) => state.token)
  const [activeTab, setActiveTab] = useState('datos')
  const [record, setRecord] = useState<{ patient: { fullName: string; allergies: string[]; contact: string }; sections: Record<string, string> } | null>(null)
  const [notes, setNotes] = useState<ClinicalNote[]>([])
  const [filterType, setFilterType] = useState('')

  useEffect(() => {
    if (!token || !patientId) return
    fetchRecord(token, patientId).then(setRecord).catch(() => undefined)
  }, [token, patientId])

  useEffect(() => {
    if (!token || !patientId) return
    fetchNotes(token, patientId, filterType || undefined).then(setNotes).catch(() => setNotes([]))
  }, [token, patientId, filterType])

  const tabContent = useMemo(() => {
    if (!record) return <p>Cargando expediente...</p>

    switch (activeTab) {
      case 'datos':
        return (
          <div className="content-card">
            <p><strong>Paciente:</strong> {record.patient.fullName}</p>
            <p><strong>Alergias:</strong> {record.patient.allergies.join(', ')}</p>
            <p><strong>Contacto:</strong> {record.patient.contact}</p>
          </div>
        )
      case 'historia':
        return <div className="content-card">{record.sections.historiaClinica}</div>
      case 'notas':
        return (
          <div className="content-card">
            <div className="inline-row">
              <select value={filterType} onChange={(event) => setFilterType(event.target.value)}>
                <option value="">Todas</option>
                <option value="evolucion">Evolucion</option>
                <option value="urgencias">Urgencias</option>
                <option value="postoperatoria">Postoperatoria</option>
              </select>
              <Link className="primary-btn" to={`/nota/${patientId}?type=evolucion`}>
                Nueva nota
              </Link>
            </div>
            <ul className="notes-list">
              {notes.map((item) => (
                <li key={item.id}>
                  <strong>{item.type.toUpperCase()}</strong>
                  <span>{dayjs(item.createdAt).format('DD/MM/YYYY HH:mm')}</span>
                  <p>{item.diagnosis}</p>
                </li>
              ))}
              {notes.length === 0 ? <li>Sin notas registradas.</li> : null}
            </ul>
          </div>
        )
      case 'procedimientos':
        return <div className="content-card">{record.sections.procedimientos}</div>
      case 'enfermeria':
        return <div className="content-card">{record.sections.enfermeria}</div>
      case 'estudios':
        return <div className="content-card">{record.sections.estudios}</div>
      case 'documentos':
        return <div className="content-card">{record.sections.documentosLegales}</div>
      default:
        return null
    }
  }, [activeTab, notes, patientId, record, filterType])

  return (
    <main className="page-shell">
      <h2>Expediente Clinico</h2>
      <SwipeTabs tabs={tabItems} activeTab={activeTab} onTabChange={setActiveTab} />
      {tabContent}
    </main>
  )
}
