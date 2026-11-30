// Postmark from Postmarked Kitchen (ProvenanceStamp), trimmed to one variant.
const hash = (str: string) => {
  let h = 2166136261 >>> 0
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619) >>> 0
  return h
}

// 18 characters fill the arc. Longer text drops whole words: "KAMALA AUNTY'S KIT" reads as broken.
const fit = (s: string, n = 18) => s.length <= n ? s : s.slice(0, n + 1).match(/^(.*\S)\s/)?.[1] ?? s.slice(0, n)

export function Stamp({ top, date, size = 92, color = 'var(--postmark)' }: { top: string; date: string; size?: number; color?: string }) {
  const rot = ((hash(top + date) % 80) - 40) / 10
  const id = `pm${hash(top + date)}`
  const circ = 2 * Math.PI * 40
  const when = new Date(date).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }).toUpperCase()
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden style={{ color, fontFamily: 'var(--serif)', opacity: 0.82, transform: `rotate(${rot}deg)`, flexShrink: 0 }}>
      <defs>
        <path id={`${id}-t`} d="M 19,50 A 31,31 0 0,1 81,50" />
        <path id={`${id}-b`} d="M 26,50 A 24,24 0 0,0 74,50" />
      </defs>
      <circle cx={50} cy={50} r={40} fill="none" stroke="currentColor" strokeWidth={1.8}
        strokeDasharray={`${circ * 0.92} ${circ * 0.08}`} strokeDashoffset={circ * 0.04} />
      <circle cx={50} cy={50} r={33} fill="none" stroke="currentColor" strokeWidth={0.6} strokeDasharray="1.5 2.5" />
      <text fill="currentColor" fontSize={8} fontWeight={600} letterSpacing={1.2} textAnchor="middle">
        <textPath href={`#${id}-t`} startOffset="50%">{fit(top.toUpperCase())}</textPath>
      </text>
      <text fill="currentColor" fontSize={7} letterSpacing={0.8} textAnchor="middle">
        <textPath href={`#${id}-b`} startOffset="50%">{when}</textPath>
      </text>
      {/* The post office's name: a screenshot of any card carries the app name. */}
      <text x={50} y={53.2} fill="currentColor" fontSize={9} fontWeight={600} letterSpacing={1} textAnchor="middle">PAKWAANI</text>
      {[41, 61].map(y => (
        <path key={y} d={`M 32,${y} q 3,-2.4 6,0 t 6,0 t 6,0 t 6,0 t 6,0 t 6,0`} fill="none" stroke="currentColor" strokeWidth={0.9} strokeLinecap="round" />
      ))}
    </svg>
  )
}
