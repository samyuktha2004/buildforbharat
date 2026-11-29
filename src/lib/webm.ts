// Joins two MediaRecorder WebM files without re-encoding: B's audio clusters are copied
// after A's, with B's timestamps moved past A's end. Size is A + B minus B's header.
// Chrome writes the Segment and every Cluster with "unknown size", so clusters can be appended.

const SEGMENT = 0x18538067
const TRACKS = 0x1654ae6b
const CLUSTER = 0x1f43b675
const TIMECODE = 0xe7
const SIMPLEBLOCK = 0xa3
// ponytail: Opus frames from MediaRecorder are 20 ms; the gap at the join is at most one frame.
const FRAME_MS = 20

type El = { id: number; idLen: number; at: number; body: number; end: number }

function read(d: Uint8Array, i: number): El | null {
  if (i >= d.length) return null
  let idLen = 1
  for (let m = 0x80; idLen <= 4 && !(d[i] & m); m >>= 1) idLen++
  if (idLen > 4 || i + idLen >= d.length) return null
  let id = 0
  for (let k = 0; k < idLen; k++) id = id * 256 + d[i + k]
  const j = i + idLen
  let len = 1, m = 0x80
  for (; len <= 8 && !(d[j] & m); m >>= 1) len++
  if (len > 8 || j + len > d.length) return null
  let size = d[j] & (m - 1)
  let unknown = size === m - 1
  for (let k = 1; k < len; k++) { size = size * 256 + d[j + k]; unknown &&= d[j + k] === 0xff }
  const body = j + len
  return { id, idLen, at: i, body, end: unknown ? Infinity : body + size }
}

const uint = (d: Uint8Array, a: number, b: number) => { let v = 0; for (let k = a; k < b; k++) v = v * 256 + d[k]; return v }

type Parsed = { tracks: Uint8Array; firstCluster: number; cut: number; endMs: number; items: El[] }

// Walks the Segment flat: clusters are entered, everything else is skipped whole.
// A file cut off mid-element (a draft saved mid-call) ends at the last whole element.
function parse(d: Uint8Array): Parsed | null {
  const ebml = read(d, 0)
  if (!ebml || ebml.id !== 0x1a45dfa3) return null
  const seg = read(d, ebml.end)
  if (!seg || seg.id !== SEGMENT || seg.end !== Infinity) return null
  let tracks: Uint8Array | null = null
  let firstCluster = -1
  let tc = 0
  let endMs = 0
  const items: El[] = []
  let i = seg.body
  for (let e = read(d, i); e && (e.id === CLUSTER || e.end <= d.length); e = read(d, i)) {
    if (e.id === CLUSTER) {
      if (firstCluster < 0) firstCluster = e.at
      items.push(e)
      i = e.body
      continue
    }
    if (e.id === TRACKS) tracks = d.subarray(e.at, e.end)
    if (e.id === TIMECODE) tc = uint(d, e.body, e.end)
    if (e.id === SIMPLEBLOCK) {
      // A block starts with the track number (a vint), then its time from the cluster's, int16.
      let tl = 1
      for (let m = 0x80; tl <= 8 && !(d[e.body] & m); m >>= 1) tl++
      const rel = new DataView(d.buffer, d.byteOffset + e.body + tl, 2).getInt16(0)
      endMs = Math.max(endMs, tc + rel + FRAME_MS)
    }
    if (firstCluster >= 0) items.push(e)
    i = e.end
  }
  if (!tracks || firstCluster < 0) return null
  return { tracks, firstCluster, cut: i, endMs, items }
}

// Chrome gives every recording a random TrackUID; blocks name the track by number, so the UID is ignored.
const noUid = (t: Uint8Array) => {
  const c = t.slice()
  for (let k = 0; k + 2 < c.length; k++) if (c[k] === 0x73 && c[k + 1] === 0xc5) { const u = read(c, k); if (u) c.fill(0, u.body, Math.min(u.end, c.length)); break }
  return c
}
const same = (a: Uint8Array, b: Uint8Array) => { const [x, y] = [noUid(a), noUid(b)]; return x.length === y.length && x.every((v, k) => v === y[k]) }

/** Length of a MediaRecorder WebM file in seconds, or null if it is not one. */
export const webmSeconds = (d: Uint8Array) => { const p = parse(d); return p ? p.endMs / 1000 : null }

/** A then B as one WebM file, or null when they cannot be joined (other format, other codec settings). */
export function joinWebm(a: Uint8Array, b: Uint8Array): Uint8Array | null {
  const pa = parse(a)
  const pb = parse(b)
  if (!pa || !pb || !same(pa.tracks, pb.tracks)) return null
  const parts: Uint8Array[] = [a.subarray(0, pa.cut)]
  for (const e of pb.items) {
    if (e.id === CLUSTER) {
      // Unknown size, so a cluster never has to be measured after its timecode grows.
      parts.push(b.subarray(e.at, e.at + e.idLen), Uint8Array.of(0x01, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff))
    } else if (e.id === TIMECODE) {
      const v = uint(b, e.body, e.end) + pa.endMs
      const out = new Uint8Array(10)
      out[0] = TIMECODE
      out[1] = 0x88
      new DataView(out.buffer).setBigUint64(2, BigInt(v))
      parts.push(out)
    } else parts.push(b.subarray(e.at, e.end))
  }
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0))
  let o = 0
  for (const p of parts) { out.set(p, o); o += p.length }
  return out
}
