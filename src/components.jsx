import { createContext, useContext, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { TEAM, JIRA_MEMBER } from './team.js'
import prs from './data/prs.json'
import jira from './data/jira.json'

export const ZoomCtx = createContext(() => {})
const asset = (p) => `${import.meta.env.BASE_URL}${p}`

/* ---------- Animations ---------- */
export const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: 0.08 + i * 0.07, duration: 0.55, ease: [0.22, 1, 0.36, 1] } }),
}
export function Reveal({ i = 0, children, className, style, as = 'div' }) {
  const M = motion[as]
  return (
    <M variants={fadeUp} initial="hidden" animate="show" custom={i} className={className} style={style}>
      {children}
    </M>
  )
}

/* ---------- En-tête de diapositive ---------- */
export function Head({ eyebrow, title, lead, color }) {
  return (
    <div>
      <Reveal i={0}>
        <span className="eyebrow" style={color ? { color } : undefined}><span className="bar" />{eyebrow}</span>
      </Reveal>
      <Reveal i={1} as="h1" className="title"><span className="grad">{title}</span></Reveal>
      {lead && <Reveal i={2} as="p" className="lead">{lead}</Reveal>}
    </div>
  )
}

export function Avatar({ id, size = 26 }) {
  const m = TEAM[id]
  return (
    <span className="avatar" style={{ background: m.color, width: size, height: size, fontSize: size * 0.4 }}>{m.initials}</span>
  )
}

/* ---------- Capture d'écran zoomable ---------- */
export function Shot({ src, url, caption, live, style, pos, fit, i = 3 }) {
  const zoom = useContext(ZoomCtx)
  return (
    <Reveal i={i} className="shot" style={style}>
      <div onClick={() => zoom({ src: asset(src), caption })} style={{ display: 'contents' }}>
        <div className="chrome">
          <i /><i /><i />
          <div className="url">{url}</div>
          {live && <span className="live">capturé le 18/12</span>}
        </div>
        <div className="img" style={fit === 'contain' ? { background: '#fff' } : undefined}><img src={asset(src)} alt={caption || url} style={{ objectPosition: pos, objectFit: fit }} /></div>
        {caption && <figcaption>{caption}</figcaption>}
      </div>
    </Reveal>
  )
}

/* ---------- Terminal : coloration simple des sorties kubectl ---------- */
function colorLine(l, k) {
  if (l.startsWith('$')) {
    const [cmd, cm] = l.split('   #')
    return <div key={k}><span className="cmd">{cmd}</span>{cm && <span className="cm">   #{cm}</span>}</div>
  }
  if (/SuccessfulRescale|New size: [23]/.test(l)) return <div key={k} className="ok">{l}</div>
  if (/New size: 1/.test(l)) return <div key={k} className="warn">{l}</div>
  if (/deleted|scaled.*0|FIRING|Terminating/i.test(l)) return <div key={k} className="bad">{l}</div>
  if (/0\/1\s+Running|ContainerCreating/.test(l)) return <div key={k} className="warn">{l}</div>
  if (/successfully rolled out|1\/1\s+Running/.test(l)) return <div key={k} className="ok">{l}</div>
  return <div key={k}>{l || ' '}</div>
}
export function Terminal({ title = 'powershell — minikube', text, style, fontSize, i = 3 }) {
  return (
    <Reveal i={i} className="term" style={style}>
      <div className="chrome">
        <i style={{ background: '#ef4444' }} /><i style={{ background: '#f59e0b' }} /><i style={{ background: '#22c55e' }} />
        <span style={{ marginLeft: 8 }}>{title}</span>
      </div>
      <pre style={fontSize ? { fontSize } : undefined}>{text.split('\n').map(colorLine)}</pre>
    </Reveal>
  )
}

/* ---------- Compteur animé ---------- */
export function Stat({ v, l, color, i = 2 }) {
  return (
    <Reveal i={i} className="stat">
      <span className="v" style={color ? { color } : undefined}>{v}</span>
      <span className="l">{l}</span>
    </Reveal>
  )
}

/* ---------- Graphe Git (données réelles : PR fusionnées dans main) ---------- */
const KIND = {
  feature: { c: '#38bdf8', l: 'Fonctionnalité' },
  fix: { c: '#f59e0b', l: 'Correction' },
  test: { c: '#f472b6', l: 'Tests' },
  setup: { c: '#34d399', l: 'Pipelines et infrastructure' },
  develop: { c: '#a78bfa', l: 'develop' },
}
const kindOf = (b) => b.startsWith('feature') ? (/s3-|SAD-6[23]/.test(b) ? 'setup' : 'feature')
  : b.startsWith('hotfix') || b.startsWith('fix') ? 'fix'
  : b.startsWith('test') ? 'test' : b.startsWith('setup') ? 'setup' : 'develop'

export function GitGraph() {
  const [hover, setHover] = useState(null)
  const W = 1440, H = 330, x0 = 40, x1 = W - 40, mainY = 220
  const n = prs.length
  const xs = (i) => x0 + (i * (x1 - x0)) / (n - 1)
  const lanes = [70, 110, 150]
  const sprints = [
    { from: '2026-11-10', to: '2026-11-22', l: 'Sprint 1 · Développement', c: '#38bdf8' },
    { from: '2026-11-23', to: '2026-11-30', l: 'Sprint 2 · Tests & pipelines', c: '#f472b6' },
    { from: '2026-12-01', to: '2026-12-09', l: 'Sprint 3', c: '#34d399' },
  ]
  const idx = (d) => prs.findIndex((p) => p.date >= d)
  const range = sprints.map((s) => {
    const a = idx(s.from), b = prs.findLastIndex((p) => p.date <= s.to)
    return { ...s, xa: xs(a) - 14, xb: xs(b) + 14 }
  })
  return (
    <div style={{ position: 'relative' }}>
      <div className="git-scroll">
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ overflow: 'visible' }}>
        {range.map((s, k) => (
          <g key={k}>
            <rect x={s.xa} y={20} width={s.xb - s.xa} height={H - 40} rx={14} fill={s.c} opacity={0.05} />
            <text x={s.xa + 12} y={H - 30} fill={s.c} fontSize={17} fontWeight={600}>{s.l}</text>
          </g>
        ))}
        <motion.line x1={x0 - 20} x2={x1 + 20} y1={mainY} y2={mainY} stroke="#e8edf7" strokeWidth={3}
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2 }} />
        <text x={x0 - 20} y={mainY + 30} fill="#b6c1d6" fontSize={16} fontFamily="JetBrains Mono">main</text>
        {prs.map((p, i) => {
          const k = kindOf(p.branch), c = KIND[k].c, y = lanes[i % 3], x = xs(i), xb = x - 22
          return (
            <motion.g key={p.pr} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.03 }}
              onMouseEnter={() => setHover({ ...p, x, k })} onMouseLeave={() => setHover(null)} style={{ cursor: 'pointer' }}>
              <path d={`M ${xb - 6} ${mainY} C ${xb - 6} ${y + 20}, ${xb} ${y}, ${xb + 4} ${y} L ${x - 4} ${y} C ${x} ${y}, ${x} ${y + 20}, ${x} ${mainY}`}
                fill="none" stroke={c} strokeWidth={2} opacity={hover && hover.pr !== p.pr ? 0.25 : 0.9} />
              <circle cx={xb + 4} cy={y} r={4} fill={c} />
              <circle cx={x} cy={mainY} r={hover?.pr === p.pr ? 8 : 6} fill="#070b14" stroke={c} strokeWidth={2.5} />
            </motion.g>
          )
        })}
      </svg>
      </div>
      {hover && (
        <div className="git-tip" style={{
          position: 'absolute', left: `${(hover.x / W) * 100}%`, top: 0, transform: 'translate(-50%, -110%)',
          background: '#0e1526', border: `1px solid ${KIND[hover.k].c}`, borderRadius: 10, padding: '8px 12px',
          fontSize: 17, whiteSpace: 'nowrap', pointerEvents: 'none',
        }}>
          <b>PR #{hover.pr}</b> <span className="mono" style={{ color: KIND[hover.k].c }}>{hover.branch}</span>
          <div className="dim">fusionnée le {hover.date.split('-').reverse().join('/')}</div>
        </div>
      )}
      <div className="row" style={{ gap: 18, marginTop: 10, flexWrap: 'wrap' }}>
        {Object.values(KIND).map((k) => (
          <span key={k.l} className="tag"><span style={{ width: 10, height: 10, borderRadius: 3, background: k.c }} />{k.l}</span>
        ))}
      </div>
    </div>
  )
}

/* ---------- Backlog Jira (export réel) ---------- */
export const sprintOf = (s) => s.startsWith('[S3') ? 3 : s.startsWith('TEST') ? 2 : 1
export const jiraData = jira
export function JiraBacklog() {
  const [who, setWho] = useState('all')
  const [sp, setSp] = useState(0)
  const rows = useMemo(() => jira
    .filter((j) => who === 'all' || JIRA_MEMBER[j.assignee] === who)
    .filter((j) => !sp || sprintOf(j.summary) === sp)
    .sort((a, b) => sprintOf(a.summary) - sprintOf(b.summary) || a.key.localeCompare(b.key, 'fr', { numeric: true })), [who, sp])
  const prio = { Highest: '#ef4444', High: '#f97316', Medium: '#eab308', Low: '#22c55e' }
  const statusCls = (s) => s === 'Done' ? 'ok' : s === 'To Do' ? '' : 'warn'
  const Btn = ({ on, onClick, children, color }) => (
    <button onClick={onClick} className="tag" style={{
      cursor: 'pointer', borderColor: on ? (color || 'var(--accent)') : undefined,
      color: on ? 'var(--text)' : undefined, background: on ? 'rgba(56,189,248,0.10)' : undefined,
    }}>{children}</button>
  )
  return (
    <div className="col" style={{ gap: 12, minHeight: 0, flex: 1 }}>
      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <Btn on={who === 'all'} onClick={() => setWho('all')}>Toute l'équipe</Btn>
        {Object.entries(TEAM).map(([id, m]) => (
          <Btn key={id} on={who === id} color={m.color} onClick={() => setWho(id)}>
            <span style={{ width: 8, height: 8, borderRadius: 4, background: m.color }} />{m.short}
          </Btn>
        ))}
        {[0, 1, 2, 3].map((s) => <Btn key={s} on={sp === s} onClick={() => setSp(s)}>{s ? `Sprint ${s}` : 'Tous les sprints'}</Btn>)}
        <span className="tag" style={{ marginLeft: 'auto' }}>{rows.length} tickets</span>
      </div>
      <div className="card" style={{ padding: 0, overflow: 'auto', flex: 1, minHeight: 0 }}>
        <table className="t">
          <thead style={{ position: 'sticky', top: 0, background: '#0d1424' }}>
            <tr><th>Clé</th><th>Résumé</th><th>Sprint</th><th>Assigné</th><th>Priorité</th><th>Statut</th></tr>
          </thead>
          <tbody>
            {rows.map((j) => {
              const m = TEAM[JIRA_MEMBER[j.assignee]]
              return (
                <tr key={j.key}>
                  <td><code>{j.key}</code></td>
                  <td><b>{j.summary}</b></td>
                  <td>S{sprintOf(j.summary)}</td>
                  <td><span style={{ color: m?.color }}>●</span> {m?.short}</td>
                  <td><span style={{ color: prio[j.priority] }}>■</span> {j.priority}</td>
                  <td><span className={`tag ${statusCls(j.status)}`}>{j.status}</span></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
