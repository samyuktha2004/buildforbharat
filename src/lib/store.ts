import type { Ingredient, Lang } from './parse.ts'

export type Card = {
  id: string
  dish: string
  to: string
  from: string
  lang: Lang
  date: string
  ingredients: Ingredient[]
  steps: string[]
  audio: Blob | null
  sample: boolean
}

// IndexedDB, because it stores audio Blobs and localStorage cannot.
const open = () =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open('vaanivirasat', 1)
    req.onupgradeneeded = () => req.result.createObjectStore('cards', { keyPath: 'id' })
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>) {
  const db = await open()
  return new Promise<T>((resolve, reject) => {
    const req = fn(db.transaction('cards', mode).objectStore('cards'))
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

// Audio is stored as bytes: Safari Private refuses Blobs in IndexedDB.
type Stored = Omit<Card, 'audio'> & { audio: ArrayBuffer | null; audioType: string }

export async function saveCard(c: Card) {
  const row: Stored = { ...c, audio: c.audio ? await c.audio.arrayBuffer() : null, audioType: c.audio?.type ?? '' }
  return tx('readwrite', s => s.put(row))
}

export const listCards = () =>
  tx<Stored[]>('readonly', s => s.getAll()).then(rows =>
    rows
      .map(({ audioType, ...r }): Card => ({ ...r, audio: r.audio ? new Blob([r.audio], { type: audioType }) : null }))
      .sort((a, b) => b.date.localeCompare(a.date)),
  )
