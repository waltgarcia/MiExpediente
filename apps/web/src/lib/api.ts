import type { ClinicalNote, NewNotePayload, Patient, SessionUser } from '../types'

const API_BASE_URL = (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:4000'

type RequestOptions = {
  method?: 'GET' | 'POST'
  token?: string
  body?: unknown
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {})
    },
    body: options.body ? JSON.stringify(options.body) : undefined
  })

  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    const message = (payload as { message?: string }).message || 'Error de API'
    throw new Error(message)
  }

  return payload as T
}

export async function login(email: string, password: string) {
  return request<{ token: string; user: SessionUser }>('/auth/login', {
    method: 'POST',
    body: { email, password }
  })
}

export async function fetchPatients(token: string) {
  const data = await request<{ items: Patient[] }>('/patients', { token })
  return data.items
}

export async function fetchRecord(token: string, patientId: string) {
  return request<{
    patient: Patient
    sections: Record<string, string>
  }>(`/patients/${patientId}/record`, { token })
}

export async function fetchNotes(token: string, patientId: string, noteType?: string) {
  const query = noteType ? `?type=${encodeURIComponent(noteType)}` : ''
  const data = await request<{ items: ClinicalNote[] }>(`/patients/${patientId}/notes${query}`, { token })
  return data.items
}

export async function createNote(token: string, payload: NewNotePayload) {
  const data = await request<{ item: ClinicalNote }>('/notes', {
    method: 'POST',
    token,
    body: payload
  })
  return data.item
}

export async function syncNotes(token: string, notes: NewNotePayload[]) {
  return request<{ accepted: string[]; rejected: Array<{ index: number; reason: string }> }>('/sync/notes', {
    method: 'POST',
    token,
    body: { notes }
  })
}

export async function fetchAudit(token: string) {
  const data = await request<{ items: Array<{ id: string; action: string; timestamp: string; userName: string }> }>('/audit', {
    token
  })
  return data.items
}
