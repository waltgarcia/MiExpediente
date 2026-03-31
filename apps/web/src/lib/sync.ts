import { db } from './db'
import { createNote } from './api'
import type { NewNotePayload } from '../types'

export async function queueNoteForSync(payload: NewNotePayload) {
  await db.noteQueue.add({
    createdAt: Date.now(),
    kind: 'create-note',
    payload,
    status: 'pending'
  })
}

export async function syncPendingQueue(token: string) {
  const pending = await db.noteQueue.where('status').equals('pending').toArray()
  for (const item of pending) {
    try {
      await createNote(token, { ...item.payload, offlineOrigin: true })
      if (item.id) {
        await db.noteQueue.delete(item.id)
      }
    } catch (error) {
      if (item.id) {
        await db.noteQueue.update(item.id, {
          status: 'error',
          error: error instanceof Error ? error.message : 'No se pudo sincronizar'
        })
      }
    }
  }
}
