import Dexie, { type EntityTable } from 'dexie'
import type { NewNotePayload, QueueItem } from '../types'

interface DraftNote {
  id?: number
  patientId: string
  payload: NewNotePayload
  updatedAt: number
}

const db = new Dexie('miexpediente') as Dexie & {
  noteQueue: EntityTable<QueueItem, 'id'>
  noteDrafts: EntityTable<DraftNote, 'id'>
}

db.version(1).stores({
  noteQueue: '++id, createdAt, status',
  noteDrafts: '++id, patientId, updatedAt'
})

export { db }
