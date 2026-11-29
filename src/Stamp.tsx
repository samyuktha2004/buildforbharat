// Postmark from Postmarked Kitchen (ProvenanceStamp), trimmed to one variant.
const hash = (str: string) => {
  let h = 2166136261 >>> 0
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619) >>> 0
  return h
}

export function Stamp({ top, date, size = 92, color = '#2A4A78' }: { top: string; date: string; size?: number; color?: string }) {
  const rot = ((hash(top + date) % 80) - 40) / 10
  const id = `pm${hash(top + date)}`
  const circ = 2 * Math.PI * 40
  const when = new Date(date).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }).toUpperCase()
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden style={{ opacity: 0.82, transform: `rotate(${rot}deg)`, flexShrink: 0 }}>
      <defs>
        <path id={`${id}-t`} d="M 19,50 A 31,31 0 0,1 81,50" />
        <path id={`${id}-b`} d="M 26,50 A 24,24 0 0,0 74,50" />
      </defs>
      <circle cx={50} cy={50} r={40} fill="none" stroke={color} strokeWidth={1.8}
        strokeDasharray={`${circ * 0.92} ${circ * 0.08}`} strokeDashoffset={circ * 0.04} />
      <circle cx={50} cy={50} r={33} fill="none" stroke={color} strokeWidth={0.6} strokeDasharray="1.5 2.5" />
      <text fill={color} fontSize={8} fontFamily="'Lora',serif" fontWeight={700} letterSpacing={1.2} textAnchor="middle">
        <textPath href={`#${id}-t`} startOffset="50%">{top.toUpperCase().slice(0, 18)}</textPath>
      </text>
      <text fill={color} fontSize={7} fontFamily="'Lora',serif" letterSpacing={0.8} textAnchor="middle">
        <textPath href={`#${id}-b`} startOffset="50%">{when}</textPath>
      </text>
      {[44, 50, 56].map(y => (
        <path key={y} d={`M 30,${y} q 3,-2.4 6,0 t 6,0 t 6,0 t 6,0`} fill="none" stroke={color} strokeWidth={0.9} strokeLinecap="round" />
      ))}
    </svg>
  )
}
