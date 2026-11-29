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
  // Per step: [start, end] seconds inside audio, so cook mode can play that step in the elder's voice.
  // null for a typed line. Missing on older cards.
  marks?: ([number, number] | null)[]
}

// IndexedDB, because it stores audio Blobs and localStorage cannot.
const open = () =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open('pakwaani', 1)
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

// A link is outside input. A card the screens cannot draw must not reach them or the saved list.
const isCard = (c: Partial<Omit<Card, 'audio'>> | null) =>
  !!c && typeof c.id === 'string' && typeof c.dish === 'string' && typeof c.to === 'string' && (c.lang === 'ta' || c.lang === 'hi') &&
  Array.isArray(c.steps) && c.steps.every(s => typeof s === 'string') &&
  Array.isArray(c.ingredients) && c.ingredients.every(i => !!i && typeof i.key === 'string' && typeof i.native === 'string')

export const listCards = () =>
  tx<Stored[]>('readonly', s => s.getAll()).then(rows =>
    rows
      .filter(isCard)
      .map(({ audioType, ...r }): Card => ({ ...r, audio: r.audio ? new Blob([r.audio], { type: audioType }) : null }))
      .sort((a, b) => b.date.localeCompare(a.date)),
  )

// A card travels to the asker inside a link (#card=…), so it reaches their recipe
// box with no server. Audio is too big for a link; it goes as a WhatsApp file.
const b64url = (b: Uint8Array) => btoa(Array.from(b, c => String.fromCharCode(c)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const unb64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
const pipe = async (data: Uint8Array, t: CompressionStream | DecompressionStream) =>
  new Uint8Array(await new Response(new Blob([data as BlobPart]).stream().pipeThrough(t)).arrayBuffer())

export async function encodeCard(c: Card): Promise<string> {
  const { audio: _audio, ...rest } = c
  const bytes = new TextEncoder().encode(JSON.stringify(rest))
  return b64url(await pipe(bytes, new CompressionStream('deflate-raw')))
}

export async function decodeCard(s: string): Promise<Card> {
  const json = new TextDecoder().decode(await pipe(unb64url(s), new DecompressionStream('deflate-raw')))
  const card = JSON.parse(json) as Omit<Card, 'audio'>
  if (!isCard(card)) throw new Error('not a recipe card')
  return { ...card, audio: null }
}
