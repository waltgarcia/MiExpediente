export type Role = 'medico' | 'enfermeria' | 'administrativo'

export interface SessionUser {
  id: string
  fullName: string
  email: string
  role: Role
}

export interface Patient {
  id: string
  expedienteId: string
  fullName: string
  age: number
  diagnosis: string
  location: string
  allergies: string[]
  contact: string
}

export type NoteType = 'evolucion' | 'urgencias' | 'postoperatoria'

export interface VitalSigns {
  heartRate?: number
  respiratoryRate?: number
  bloodPressure?: string
  temperature?: number
  oxygenSat?: number
}

export interface NewNotePayload {
  patientId: string
  type: NoteType
  diagnosis: string
  treatment: string
  signature: boolean
  prognosis?: 'bueno' | 'reservado' | 'malo'
  motive?: string
  destination?: string
  findings?: string
  incidents?: string
  gauzeCount?: 'correcto' | 'incorrecto'
  evolutionText?: string
  vitalSigns: VitalSigns
  offlineOrigin?: boolean
}

export interface ClinicalNote extends NewNotePayload {
  id: string
  createdAt: string
  updatedAt: string
  createdByUserId: string
  createdByName: string
}

export interface QueueItem {
  id?: number
  createdAt: number
  kind: 'create-note'
  payload: NewNotePayload
  status: 'pending' | 'error'
  error?: string
}
