import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../lib/db'

export function SyncQueueChip() {
  const pending = useLiveQuery(() => db.noteQueue.where('status').equals('pending').count(), [])
  const errors = useLiveQuery(() => db.noteQueue.where('status').equals('error').count(), [])

  return (
    <div className="sync-chip" aria-live="polite">
      <span>Sincronizacion</span>
      <strong>{pending ?? 0} pendientes</strong>
      <strong>{errors ?? 0} con error</strong>
    </div>
  )
}
