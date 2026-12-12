import type { Ingredient, Lang } from './parse.ts'
import { checkMethod, READINGS, type Reading, type Step } from './method.ts'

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
  // Tidied steps per reading, made only when a reader picks that reading. Missing: show `steps`.
  method?: Partial<Record<Reading, Step[]>>
  // An unfinished call, saved after every line so a crash or a dead battery loses nothing.
  draft?: boolean
  // The asker's own changes ("I use 2 chillies"). The elder's steps stay as said.
  notes?: string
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
    const t = db.transaction('cards', mode)
    const req = fn(t.objectStore('cards'))
    // A full disk fails at commit, after the request succeeded: only "complete" means saved.
    t.oncomplete = () => { db.close(); resolve(req.result) }
    t.onabort = () => { db.close(); reject(t.error ?? req.error ?? new Error('transaction aborted')) }
  })
}

// Audio is stored as bytes: Safari Private refuses Blobs in IndexedDB.
type Stored = Omit<Card, 'audio'> & { audio: ArrayBuffer | null; audioType: string }

export async function saveCard(c: Card) {
  const row: Stored = { ...c, audio: c.audio ? await c.audio.arrayBuffer() : null, audioType: c.audio?.type ?? '' }
  const key = await tx('readwrite', s => s.put(row))
  // Without this, Chrome clears the voice when the disk is low. Granting is the browser's call; Firefox asks once.
  if (c.audio && !c.sample && !c.draft) void navigator.storage?.persisted?.().then(p => p || navigator.storage.persist()).catch(() => {})
  return key
}

export const deleteCard = (id: string) => tx('readwrite', s => s.delete(id))

// A link is outside input. A card the screens cannot draw must not reach them or the saved list.
const isCard = (c: Partial<Omit<Card, 'audio'>> | null) =>
  !!c && typeof c.id === 'string' && typeof c.dish === 'string' && typeof c.to === 'string' && typeof c.date === 'string' && (c.lang === 'ta' || c.lang === 'hi') &&
  Array.isArray(c.steps) && c.steps.every(s => typeof s === 'string') &&
  Array.isArray(c.ingredients) && c.ingredients.every(i => !!i && typeof i.key === 'string' && typeof i.native === 'string')

const allCards = () =>
  tx<Stored[]>('readonly', s => s.getAll()).then(rows =>
    rows
      .filter(isCard)
      .map(({ audioType, ...r }): Card => ({ ...r, audio: r.audio ? new Blob([r.audio], { type: audioType }) : null }))
      .sort((a, b) => b.date.localeCompare(a.date)),
  )
export const listCards = () => allCards().then(cs => cs.filter(c => !c.draft))

// One draft per recipe request: the same link opened again finds it.
export const draftId = (w: { lang: Lang; from: string; to: string; dish: string }) => `draft:${w.lang}:${w.from}:${w.to}:${w.dish}`.toLowerCase()
export const getDraft = (id: string) => allCards().then(cs => cs.find(c => c.id === id && c.draft) ?? null, () => null)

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
  // A tidied method in a link gets the same checks as Sarvam's answer; a failed one is dropped.
  // A link cannot hide a card as a draft, and marks that are not [start, end] pairs would break cook mode.
  const { method: sent, marks, draft: _draft, notes, ...rest } = card
  const okMarks = Array.isArray(marks) && marks.every(m => m === null || (Array.isArray(m) && m.length === 2 && m.every(x => typeof x === 'number')))
  const method: NonNullable<Card['method']> = {}
  for (const r of READINGS) {
    const ok = sent?.[r] && checkMethod(sent[r], card, r)
    if (ok) method[r] = ok
  }
  return { ...rest, ...(typeof notes === 'string' && notes.trim() ? { notes: notes.slice(0, 2000) } : {}), ...(okMarks ? { marks } : {}), ...(Object.keys(method).length ? { method } : {}), audio: null }
}
