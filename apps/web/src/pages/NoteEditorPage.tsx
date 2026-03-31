import { useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { createNote } from '../lib/api'
import { queueNoteForSync } from '../lib/sync'
import { useSessionStore } from '../store/useSessionStore'
import type { NewNotePayload, NoteType } from '../types'

const cie10Mock = ['E11.9 Diabetes mellitus tipo 2', 'I10 Hipertension esencial', 'J18.9 Neumonia no especificada']

export function NoteEditorPage() {
  const { patientId = '' } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const token = useSessionStore((state) => state.token)

  const [type, setType] = useState<NoteType>((searchParams.get('type') as NoteType) || 'evolucion')
  const [diagnosis, setDiagnosis] = useState(cie10Mock[0])
  const [treatment, setTreatment] = useState('')
  const [prognosis, setPrognosis] = useState<'bueno' | 'reservado' | 'malo'>('bueno')
  const [motive, setMotive] = useState('')
  const [destination, setDestination] = useState('')
  const [evolutionText, setEvolutionText] = useState('')
  const [findings, setFindings] = useState('')
  const [incidents, setIncidents] = useState('')
  const [gauzeCount, setGauzeCount] = useState<'correcto' | 'incorrecto'>('correcto')
  const [heartRate, setHeartRate] = useState(80)
  const [respiratoryRate, setRespiratoryRate] = useState(18)
  const [temperature, setTemperature] = useState(36.8)
  const [bloodPressure, setBloodPressure] = useState('120/80')
  const [oxygenSat, setOxygenSat] = useState(96)
  const [error, setError] = useState('')

  const canUseSpeech = useMemo(() => 'webkitSpeechRecognition' in window, [])

  function startVoiceInput() {
    const Speech = (window as Window & { webkitSpeechRecognition?: new () => { lang: string; onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; start: () => void } }).webkitSpeechRecognition
    if (!Speech) return

    const recognition = new Speech()
    recognition.lang = 'es-MX'
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript
      setEvolutionText((prev) => `${prev} ${transcript}`.trim())
    }
    recognition.start()
  }

  async function submitNote(event: React.FormEvent) {
    event.preventDefault()
    if (!patientId || !token) return

    const payload: NewNotePayload = {
      patientId,
      type,
      diagnosis,
      treatment,
      signature: true,
      prognosis,
      motive,
      destination,
      findings,
      incidents,
      gauzeCount,
      evolutionText,
      vitalSigns: {
        heartRate,
        respiratoryRate,
        temperature,
        bloodPressure,
        oxygenSat
      }
    }

    try {
      if (!navigator.onLine) {
        await queueNoteForSync(payload)
      } else {
        await createNote(token, payload)
      }
      navigate(patientId ? `/expediente/${patientId}` : '/')
    } catch (submitError) {
      await queueNoteForSync(payload)
      setError(submitError instanceof Error ? `${submitError.message}. Se envio a cola offline.` : 'Error al guardar')
    }
  }

  return (
    <main className="page-shell">
      <h2>Nueva nota clinica</h2>
      <p className="norm-banner">Registro obligatorio: fecha, hora, nombre completo y firma.</p>
      <form className="form-grid" onSubmit={submitNote}>
        <label>
          Tipo de nota
          <select value={type} onChange={(event) => setType(event.target.value as NoteType)}>
            <option value="evolucion">Evolucion</option>
            <option value="urgencias">Urgencias</option>
            <option value="postoperatoria">Postoperatoria</option>
          </select>
        </label>

        <label>
          Diagnostico CIE-10
          <input list="cie10-list" value={diagnosis} onChange={(event) => setDiagnosis(event.target.value)} />
        </label>
        <datalist id="cie10-list">
          {cie10Mock.map((item) => (
            <option value={item} key={item} />
          ))}
        </datalist>

        <label>
          Tratamiento
          <textarea value={treatment} onChange={(event) => setTreatment(event.target.value)} rows={3} />
        </label>

        {type === 'evolucion' ? (
          <label>
            Evolucion diaria
            <textarea value={evolutionText} onChange={(event) => setEvolutionText(event.target.value)} rows={4} />
          </label>
        ) : null}

        {type === 'urgencias' ? (
          <>
            <label>
              Motivo de atencion
              <input value={motive} onChange={(event) => setMotive(event.target.value)} />
            </label>
            <label>
              Destino
              <input value={destination} onChange={(event) => setDestination(event.target.value)} />
            </label>
          </>
        ) : null}

        {type === 'postoperatoria' ? (
          <>
            <label>
              Hallazgos
              <textarea value={findings} onChange={(event) => setFindings(event.target.value)} rows={3} />
            </label>
            <label>
              Incidentes/accidentes
              <textarea value={incidents} onChange={(event) => setIncidents(event.target.value)} rows={2} />
            </label>
            <label>
              Conteo de gasas/compresas
              <select value={gauzeCount} onChange={(event) => setGauzeCount(event.target.value as 'correcto' | 'incorrecto')}>
                <option value="correcto">Correcto</option>
                <option value="incorrecto">Incorrecto</option>
              </select>
            </label>
          </>
        ) : null}

        <fieldset className="vitals-grid">
          <legend>Signos vitales</legend>
          <label>
            FC
            <div className="inline-row">
              <button type="button" className="secondary-btn" onClick={() => setHeartRate((v) => v + 1)}>
                +1
              </button>
              <input type="number" value={heartRate} onChange={(event) => setHeartRate(Number(event.target.value))} />
            </div>
          </label>
          <label>
            FR
            <input type="number" value={respiratoryRate} onChange={(event) => setRespiratoryRate(Number(event.target.value))} />
          </label>
          <label>
            Temp
            <input type="number" step="0.1" value={temperature} onChange={(event) => setTemperature(Number(event.target.value))} />
          </label>
          <label>
            TA
            <input value={bloodPressure} onChange={(event) => setBloodPressure(event.target.value)} />
          </label>
          <label>
            SpO2
            <input type="number" value={oxygenSat} onChange={(event) => setOxygenSat(Number(event.target.value))} />
          </label>
        </fieldset>

        <label>
          Pronostico
          <select value={prognosis} onChange={(event) => setPrognosis(event.target.value as 'bueno' | 'reservado' | 'malo')}>
            <option value="bueno">Bueno</option>
            <option value="reservado">Reservado</option>
            <option value="malo">Malo</option>
          </select>
        </label>

        {canUseSpeech ? (
          <button type="button" className="secondary-btn" onClick={startVoiceInput}>
            Dictar por voz
          </button>
        ) : null}

        {error ? <p className="error-text">{error}</p> : null}
        <button className="primary-btn" type="submit">
          Guardar y continuar
        </button>
      </form>
    </main>
  )
}
