import { motion } from 'framer-motion'
import { QRCodeSVG } from 'qrcode.react'
import {
  CheckCircle2, GitBranch, ShieldCheck, Activity, Boxes, FlaskConical, Container, LineChart,
  Layers, ClipboardList, Bug, Cpu, HeartPulse, Repeat, Lock, Timer, Globe, ArrowRight,
} from 'lucide-react'
import { Head, Reveal, Shot, Terminal, Stat, Avatar, GitGraph, JiraBacklog, jiraData } from './components.jsx'
import { TEAM, LINKS, JIRA_MEMBER } from './team.js'
import selfHealing from './data/self-healing.txt?raw'
import panne from './data/panne.txt?raw'
import hpaEvents from './data/hpa-events.txt?raw'

const C = (id) => TEAM[id].color

/* ---------- Petits blocs réutilisables ---------- */
const Li = ({ children, color = 'var(--accent)', icon: I = CheckCircle2 }) => (
  <li><I size={20} color={color} /><span>{children}</span></li>
)
// Carte « icône + titre + une ligne »
const Point = ({ icon: I, t, d, color = 'var(--accent)', i = 4 }) => (
  <Reveal i={i} className="card" style={{ display: 'flex', gap: 16, alignItems: 'center', padding: '20px 22px' }}>
    <I size={30} color={color} style={{ flex: 'none' }} />
    <div><h3 style={{ margin: 0, fontSize: 20 }}>{t}</h3>{d && <p style={{ marginTop: 4, fontSize: 16 }}>{d}</p>}</div>
  </Reveal>
)
// Chaîne d'étapes reliées par des flèches
const Flow = ({ steps, color = 'var(--accent)', i = 3, size = 16 }) => (
  <Reveal i={i} className="row" style={{ gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
    {steps.map((s, k) => (
      <span key={s} className="row" style={{ gap: 10, alignItems: 'center' }}>
        <motion.span initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + k * 0.1 }}
          className="tag" style={{ fontSize: size, padding: '7px 14px', color: 'var(--text)', borderColor: color }}>{s}</motion.span>
        {k < steps.length - 1 && <ArrowRight size={18} color="var(--dim)" />}
      </span>
    ))}
  </Reveal>
)

/* Événements HPA réels du 18/12 (charge de 300 s, 25 clients) */
const hpaToday = hpaEvents.split('\n')
  .filter((l) => l.includes('SuccessfulRescale') && !l.includes('12d'))
  .map((l) => l.replace(/\s{2,}/g, '  ').replace('Normal  SuccessfulRescale  ', '').replace('horizontal-pod-autoscaler  ', '')
    .replace(/; reason: cpu resource utilization \(percentage of request\) above target/, '   (CPU > 60 %)')
    .replace(/; reason: All metrics below target/, '   (charge terminee)'))
const hpaTerm = [
  '$ ./scripts/load-test.ps1 -DurationSeconds 300 -Concurrency 25',
  '',
  '$ kubectl -n stockflow describe hpa stockflow',
  ...hpaToday,
  '',
  '$ kubectl -n stockflow top pods',
  'stockflow-6456cbf7b8-vnbb6     999m   402Mi',
  '',
  'Requetes envoyees: 59745',
].join('\n')

const byMember = Object.keys(TEAM).map((id) => ({
  id, n: jiraData.filter((j) => JIRA_MEMBER[j.assignee] === id).length,
}))

/* ======================================================================= */

const Cover = () => (
  <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'center' }}>
    <Reveal i={0}><span className="eyebrow"><span className="bar" />Projet DevOps</span></Reveal>
    <Reveal i={1}>
      <h1 style={{ fontSize: 120, margin: '18px 0 0', letterSpacing: '-0.045em', lineHeight: 0.95, fontWeight: 800 }}>
        Stock<span style={{ background: 'linear-gradient(90deg,#38bdf8,#a78bfa,#f472b6)', WebkitBackgroundClip: 'text', color: 'transparent' }}>Flow</span>
      </h1>
    </Reveal>
    <Reveal i={2} as="p" className="lead" style={{ fontSize: 28 }}>Du backlog Jira à la supervision en production.</Reveal>
    <Reveal i={3} className="row" style={{ marginTop: 52, gap: 14 }}>
      {Object.entries(TEAM).map(([id, m]) => (
        <div key={id} className="card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12, borderColor: `${m.color}55` }}>
          <Avatar id={id} size={38} />
          <div style={{ fontWeight: 650 }}>{m.name}</div>
        </div>
      ))}
    </Reveal>
    <Reveal i={4} className="row" style={{ marginTop: 36, gap: 28, alignItems: 'center', color: 'var(--muted)', fontSize: 17 }}>
      <span>Encadrante : <b style={{ color: 'var(--text)' }}>Madame Boukil</b></span>
      <span className="dim">|</span>
      <span>Décembre 2026</span>
      <span className="dim">|</span>
      <a href={LINKS.prod} target="_blank" rel="noreferrer" className="tag ok" style={{ textDecoration: 'none', fontSize: 14 }}><Globe size={14} />stockflow.prod.page</a>
    </Reveal>
  </div>
)

const Agenda = () => {
  const parts = [
    { id: 'chouiref', t: ['Contexte', 'Scrum & Jira', 'Kubernetes'] },
    { id: 'benchraa', t: ['Sprint 1', 'Git', 'Grafana'] },
    { id: 'wissal', t: ['Tests & CI', 'Sprint 3', 'SonarQube'] },
    { id: 'anass', t: ['Docker & CD', 'Actuator', 'Prometheus'] },
  ]
  return (
    <>
      <Head eyebrow="Sommaire" title="Qui présente quoi" />
      <div className="row" style={{ marginTop: 40, gap: 20 }}>
        {parts.map((p, k) => (
          <Reveal key={p.id} i={2 + k} className="card grow" style={{ borderTop: `3px solid ${C(p.id)}`, display: 'flex', flexDirection: 'column', gap: 20, padding: 26 }}>
            <div className="row" style={{ alignItems: 'center', gap: 12 }}>
              <Avatar id={p.id} size={46} />
              <h3 style={{ margin: 0, fontSize: 20 }}>{TEAM[p.id].name}</h3>
            </div>
            <ul className="clean" style={{ gap: 12 }}>
              {p.t.map((x) => <Li key={x} color={C(p.id)} icon={ArrowRight}><span style={{ fontSize: 19, color: 'var(--text)' }}>{x}</span></Li>)}
            </ul>
          </Reveal>
        ))}
      </div>
      <Reveal i={7} className="card" style={{ marginTop: 26, padding: '20px 24px' }}>
        <div className="k" style={{ marginBottom: 12 }}>ORDRE DE PASSAGE</div>
        <div className="row" style={{ gap: 4 }}>
          {SLIDES.map((sl, k) => (
            <motion.div key={k} title={sl.title} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.6 + k * 0.02 }}
              style={{ flex: 1, height: 28, borderRadius: 6, background: sl.speaker ? C(sl.speaker) : 'var(--line-2)', opacity: sl.speaker ? 0.85 : 1 }} />
          ))}
        </div>
        <div className="row" style={{ marginTop: 10, justifyContent: 'space-between', fontSize: 14 }}>
          <span className="dim">Intro</span><span className="dim">Sprint 1</span><span className="dim">Sprint 2</span><span className="dim">Sprint 3</span><span className="dim">Bilan</span>
        </div>
      </Reveal>
    </>
  )
}

const Contexte = () => (
  <>
    <Head eyebrow="Contexte" title="Une app simple, une chaîne DevOps complète" lead="Gestion des stocks, fournisseurs et commandes." />
    <div className="row" style={{ marginTop: 32, flex: 1, minHeight: 0 }}>
      <div className="col" style={{ width: 560, gap: 12 }}>
        {[
          [ClipboardList, 'Scrum + Jira'], [GitBranch, 'Git + Pull Requests'], [FlaskConical, 'CI : tests automatiques'],
          [Container, 'CD : Docker → blitz.cloud'], [Boxes, 'Kubernetes (Minikube)'], [Activity, 'Qualité & supervision'],
        ].map(([I, t], k) => (
          <Reveal key={t} i={3 + k * 0.5} className="card" style={{ display: 'flex', gap: 14, alignItems: 'center', padding: '14px 20px' }}>
            <I size={24} color={C('chouiref')} /><span style={{ fontSize: 19, fontWeight: 600 }}>{t}</span>
          </Reveal>
        ))}
      </div>
      <Shot src="shots/app-prod.png" url="https://stockflow.prod.page/login" caption="StockFlow en production" live style={{ flex: 1 }} i={4} />
    </div>
  </>
)

const Scrum = () => {
  const types = [
    { k: 'US', l: 'user stories', n: jiraData.filter((j) => j.summary.startsWith('US')).length, c: '#38bdf8' },
    { k: 'TECH', l: 'techniques', n: jiraData.filter((j) => j.summary.startsWith('TECH')).length, c: '#a78bfa' },
    { k: 'TEST', l: 'qualité & CI', n: jiraData.filter((j) => j.summary.startsWith('TEST')).length, c: '#f472b6' },
    { k: 'S3', l: 'DevOps', n: jiraData.filter((j) => j.summary.startsWith('[S3')).length, c: '#34d399' },
  ]
  const max = Math.max(...byMember.map((b) => b.n))
  return (
    <>
      <Head eyebrow="Organisation" title="Scrum piloté dans Jira" lead="1 ticket = 1 branche = 1 Pull Request." />
      <div className="row" style={{ marginTop: 34, flex: 1 }}>
        <Reveal i={3} className="card" style={{ width: 520, display: 'flex', flexDirection: 'column', gap: 26 }}>
          <div className="row" style={{ gap: 48 }}>
            <Stat v={jiraData.length} l="tickets" i={3} />
            <Stat v="3" l="sprints" i={4} />
            <Stat v="4" l="membres" i={5} />
          </div>
          <div className="col" style={{ gap: 14 }}>
            {types.map((t, k) => (
              <div key={t.k} className="row" style={{ alignItems: 'center', gap: 12 }}>
                <span style={{ width: 130, fontSize: 16 }}><b>{t.n}</b> <span className="muted">{t.l}</span></span>
                <div style={{ flex: 1, height: 12, background: 'var(--panel-2)', borderRadius: 6, overflow: 'hidden' }}>
                  <motion.div initial={{ width: 0 }} animate={{ width: `${(t.n / 36) * 100}%` }} transition={{ delay: 0.4 + k * 0.08, duration: 0.8 }} style={{ height: '100%', background: t.c }} />
                </div>
              </div>
            ))}
          </div>
          <Flow steps={['To Do', 'In Progress', 'In Review', 'Done']} size={14} i={6} />
        </Reveal>
        <Reveal i={4} className="card grow">
          <h3 style={{ fontSize: 20 }}>Tickets par membre</h3>
          <div className="col" style={{ gap: 22, marginTop: 22 }}>
            {byMember.map((b, k) => (
              <div key={b.id} className="row" style={{ alignItems: 'center', gap: 14 }}>
                <Avatar id={b.id} size={32} />
                <span style={{ width: 220, fontSize: 17 }}>{TEAM[b.id].name}</span>
                <div style={{ flex: 1, height: 14, background: 'var(--panel-2)', borderRadius: 7 }}>
                  <motion.div initial={{ width: 0 }} animate={{ width: `${(b.n / max) * 100}%` }} transition={{ delay: 0.5 + k * 0.1, duration: 0.8 }} style={{ height: '100%', background: C(b.id), borderRadius: 7 }} />
                </div>
                <b style={{ width: 30, textAlign: 'right', fontSize: 18 }}>{b.n}</b>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </>
  )
}

const Backlog = () => (
  <>
    <Head eyebrow="Backlog Jira" title="Le backlog réel, filtrable" />
    <Reveal i={2} className="dim" style={{ fontSize: 14, margin: '10px 0 14px' }}>Export du 05/12 · sprint 3 clôturé le 08/12</Reveal>
    <Reveal i={3} style={{ flex: 1, minHeight: 0, display: 'flex' }}><JiraBacklog /></Reveal>
  </>
)

const Roadmap = () => {
  const sprints = [
    { n: 1, d: '10 → 22 nov.', t: 'Développer', c: '#38bdf8', icon: Layers, items: ['41 tickets', 'Toutes les fonctionnalités'] },
    { n: 2, d: '23 → 29 nov.', t: 'Tester & intégrer', c: '#f472b6', icon: FlaskConical, items: ['365 tests', 'GitHub Actions', 'Déploiement blitz.cloud'] },
    { n: 3, d: '2 → 8 déc.', t: 'Exploiter', c: '#34d399', icon: Activity, items: ['Kubernetes', 'SonarQube', 'Prometheus · Grafana'] },
  ]
  return (
    <>
      <Head eyebrow="Feuille de route" title="3 sprints, 3 étapes" lead="Construire → fiabiliser → exploiter." />
      <div className="row" style={{ marginTop: 50, gap: 24, position: 'relative' }}>
        <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.3, duration: 1 }}
          style={{ position: 'absolute', top: 40, left: 40, right: 40, height: 2, background: 'linear-gradient(90deg,#38bdf8,#f472b6,#34d399)', transformOrigin: 'left' }} />
        {sprints.map((s, k) => (
          <Reveal key={s.n} i={3 + k} className="grow col" style={{ gap: 20 }}>
            <div style={{ width: 80, height: 80, borderRadius: 22, background: '#0b1120', border: `2px solid ${s.c}`, display: 'grid', placeItems: 'center', zIndex: 1 }}>
              <s.icon size={34} color={s.c} />
            </div>
            <div className="card" style={{ borderTop: `3px solid ${s.c}`, padding: 28 }}>
              <div className="k">SPRINT {s.n} · {s.d}</div>
              <h3 style={{ fontSize: 30, margin: '8px 0 18px' }}>{s.t}</h3>
              <ul className="clean" style={{ gap: 12 }}>{s.items.map((x) => <Li key={x} color={s.c}><span style={{ fontSize: 18, color: 'var(--text)' }}>{x}</span></Li>)}</ul>
            </div>
          </Reveal>
        ))}
      </div>
    </>
  )
}

/* ---------------- Benchraa : Sprint 1 ---------------- */
const Sprint1 = () => {
  const layers = [
    { n: 'Controller', c: '#38bdf8' }, { n: 'Service', c: '#a78bfa' },
    { n: 'Repository', c: '#f472b6' }, { n: 'PostgreSQL', c: '#34d399' },
  ]
  const modules = [
    ['Authentification', 'benchraa'], ['Produits', 'wissal'], ['Fournisseurs', 'anass'], ['Stock', 'anass'],
    ['Commandes', 'chouiref'], ['Alertes', 'chouiref'], ['Tableau de bord', 'benchraa'], ['Exports CSV', 'benchraa'],
  ]
  return (
    <>
      <Head eyebrow="Sprint 1 · Développement" title="D'abord une base saine" lead="Architecture en couches, puis une branche par fonctionnalité." />
      <div className="row" style={{ marginTop: 32, flex: 1 }}>
        <Reveal i={3} className="card" style={{ width: 380, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          {layers.map((l, k) => (
            <div key={l.n}>
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + k * 0.12 }}
                style={{ border: `1px solid ${l.c}66`, background: `${l.c}14`, borderRadius: 12, padding: '18px', textAlign: 'center', fontSize: 20, fontWeight: 650 }}>
                {l.n}
              </motion.div>
              {k < 3 && <div style={{ height: 22, width: 2, background: 'var(--line-2)', margin: '0 auto' }} />}
            </div>
          ))}
        </Reveal>
        <div className="grow col">
          <Reveal i={4} style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gridAutoRows: '1fr', gap: 14 }}>
            {modules.map(([m, who], k) => (
              <motion.div key={m} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + k * 0.05 }}
                className="card" style={{ borderLeft: `3px solid ${C(who)}`, display: 'flex', alignItems: 'center', gap: 14, padding: '0 20px' }}>
                <Avatar id={who} size={30} /><span style={{ fontSize: 20, fontWeight: 600 }}>{m}</span>
              </motion.div>
            ))}
          </Reveal>
          <Reveal i={5} className="row" style={{ gap: 16 }}>
            <div className="card grow"><Stat v="41" l="tickets livrés" color="#38bdf8" i={5} /></div>
            <div className="card grow"><Stat v="32" l="Pull Requests" color="#a78bfa" i={6} /></div>
            <div className="card grow"><Stat v="12 j" l="de sprint" i={7} /></div>
          </Reveal>
        </div>
      </div>
    </>
  )
}

const GitFlow = () => (
  <>
    <Head eyebrow="Workflow Git" title="Jamais de commit direct sur main" />
    <Reveal i={2} style={{ marginTop: 26 }}>
      <Flow steps={['Ticket Jira', 'Branche', 'Pull Request', 'Revue', 'CI verte', 'Merge main']} color={C('benchraa')} size={18} />
    </Reveal>
    <div className="row" style={{ marginTop: 28, flex: 1, minHeight: 0 }}>
      <div className="col" style={{ width: 480 }}>
        <Reveal i={3} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[['feature/', 'fonctionnalité', '#38bdf8'], ['hotfix/', 'correction', '#f59e0b'], ['test/', 'qualité', '#f472b6'], ['setup/', 'CI / infra', '#34d399']].map(([p, d, c]) => (
            <div key={p} className="row" style={{ alignItems: 'center', gap: 14 }}>
              <code className="c" style={{ fontSize: 16, color: c, width: 100 }}>{p}</code><span style={{ fontSize: 18 }}>{d}</span>
            </div>
          ))}
        </Reveal>
        <Reveal i={4} className="row" style={{ gap: 14 }}>
          <div className="card grow"><Stat v="108" l="commits" i={4} /></div>
          <div className="card grow"><Stat v="44" l="PR fusionnées" i={5} /></div>
        </Reveal>
      </div>
      <Shot src="shots/gh-pulls.png" url="github.com/devopsappproject/StockFlow/pulls" caption="Pull Requests sur GitHub" live style={{ flex: 1 }} i={4} />
    </div>
  </>
)

const GitGraphSlide = () => (
  <>
    <Head eyebrow="Graphe Git" title="44 PR fusionnées dans main" lead="Chaque arc = une branche. Survolez pour voir la PR." />
    <Reveal i={3} className="card" style={{ marginTop: 40, padding: '64px 28px 22px' }}><GitGraph /></Reveal>
    <Reveal i={4} className="row" style={{ marginTop: 22, gap: 16 }}>
      {[['Sprint 1', '32 PR · features'], ['Sprint 2', '8 PR · tests & CI'], ['Sprint 3', '4 PR · DevOps']].map(([t, d]) => (
        <div key={t} className="card grow" style={{ textAlign: 'center' }}><h3 style={{ margin: 0 }}>{t}</h3><p style={{ fontSize: 16 }}>{d}</p></div>
      ))}
    </Reveal>
  </>
)

/* ---------------- Wissal : Sprint 2 ---------------- */
const Tests = () => (
  <>
    <Head eyebrow="Sprint 2 · Tests" title="365 tests, 0 échec" lead="Rapides, isolés, sans base externe." />
    <div className="row" style={{ marginTop: 34, flex: 1 }}>
      <Reveal i={3} className="card" style={{ width: 620, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        {[
          { w: 280, t: 'Recette manuelle', s: 'navigateur', c: '#f59e0b' },
          { w: 420, t: 'Intégration', s: 'Spring Boot · H2 · MockMvc', c: '#a78bfa' },
          { w: 560, t: 'Unitaires', s: 'JUnit 5 · Mockito', c: '#f472b6' },
        ].map((l, k) => (
          <motion.div key={k} initial={{ opacity: 0, scaleX: 0.6 }} animate={{ opacity: 1, scaleX: 1 }} transition={{ delay: 0.5 + (2 - k) * 0.15 }}
            style={{ width: l.w, padding: '20px 10px', textAlign: 'center', borderRadius: 12, background: `${l.c}18`, border: `1px solid ${l.c}66` }}>
            <div style={{ fontWeight: 700, fontSize: 20 }}>{l.t}</div><div className="muted" style={{ fontSize: 15 }}>{l.s}</div>
          </motion.div>
        ))}
      </Reveal>
      <div className="col grow">
        <Terminal title="mvn verify" i={4} fontSize={15} text={[
          '$ mvn -B -ntp verify',
          '[INFO] Tests run: 365, Failures: 0, Errors: 0',
          '[INFO] BUILD SUCCESS',
        ].join('\n')} />
        <Reveal i={5} className="card">
          <h3 style={{ fontSize: 18 }}>Un lot de tests par membre</h3>
          <div className="row" style={{ gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
            {[['Catalogue', 'wissal'], ['Stock & alertes', 'anass'], ['Authentification', 'benchraa'], ['Commandes', 'chouiref']].map(([l, w]) => (
              <span key={l} className="tag" style={{ fontSize: 15, padding: '6px 12px', borderColor: `${C(w)}88` }}><span style={{ color: C(w) }}>●</span>{l}</span>
            ))}
          </div>
        </Reveal>
        <Point icon={Lock} t="Aucun secret dans les tests" d="Base H2 en mémoire" color={C('wissal')} i={6} />
      </div>
    </div>
  </>
)

const Pipelines = () => (
  <>
    <Head eyebrow="Sprint 2 · Intégration continue" title="Chaque PR est testée automatiquement" />
    <Reveal i={2} style={{ marginTop: 26 }}>
      <Flow steps={['Pull Request', 'Java 21', 'Tests unitaires', 'Tests intégration', 'Rapports']} color={C('wissal')} size={18} />
    </Reveal>
    <div className="row" style={{ marginTop: 28, flex: 1, minHeight: 0 }}>
      <div className="col" style={{ width: 440 }}>
        <Point icon={FlaskConical} t="1 pipeline par module" d="Seul le module modifié est testé" color={C('wissal')} i={3} />
        <Point icon={ShieldCheck} t="Merge bloqué si rouge" d="main reste toujours stable" color={C('wissal')} i={4} />
        <Point icon={ClipboardList} t="Rapports archivés" d="Même en cas d'échec" color={C('wissal')} i={5} />
      </div>
      <Shot src="shots/gh-actions.png" url="github.com/devopsappproject/StockFlow/actions" caption="38 exécutions GitHub Actions" live style={{ flex: 1 }} i={4} />
    </div>
  </>
)

/* ---------------- Anass : Docker & CD ---------------- */
const Docker = () => (
  <>
    <Head eyebrow="Conteneurisation" title="Une seule image pour tous les environnements" lead="Local · Minikube · production." />
    <div className="row" style={{ marginTop: 32, flex: 1, minHeight: 0 }}>
      <Reveal i={3} className="card" style={{ width: 640, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 16 }}>
        <div style={{ border: '1px dashed var(--line-2)', borderRadius: 14, padding: 20 }}>
          <div className="k">ÉTAGE 1 · BUILD</div>
          <div style={{ fontSize: 20, fontWeight: 650, marginTop: 6 }}>Maven + JDK 21 → app.jar</div>
        </div>
        <div style={{ textAlign: 'center' }}><ArrowRight size={26} color="var(--dim)" style={{ transform: 'rotate(90deg)' }} /></div>
        <div style={{ border: `1px solid ${C('anass')}`, background: `${C('anass')}12`, borderRadius: 14, padding: 20 }}>
          <div className="k">ÉTAGE 2 · IMAGE FINALE</div>
          <div style={{ fontSize: 20, fontWeight: 650, marginTop: 6 }}>JRE Alpine + app.jar seulement</div>
        </div>
      </Reveal>
      <div className="col grow">
        <Point icon={Layers} t="Image légère" d="Multi-stage" color={C('anass')} i={4} />
        <Point icon={Lock} t="Sécurisée" d="Non-root · aucun secret" color={C('anass')} i={5} />
        <Point icon={HeartPulse} t="Healthcheck" d="/login répond 200" color={C('anass')} i={6} />
        <Point icon={Container} t="Docker Compose" d="App + PostgreSQL" color={C('anass')} i={7} />
      </div>
    </div>
  </>
)

const CD = () => (
  <>
    <Head eyebrow="Livraison continue" title="Merge sur main = mise en ligne" />
    <Reveal i={2} style={{ marginTop: 26 }}>
      <Flow steps={['Merge main', 'Build Docker', 'Base PostgreSQL', 'stockflow.prod.page']} color={C('anass')} size={18} />
    </Reveal>
    <div className="row" style={{ marginTop: 28, flex: 1, minHeight: 0 }}>
      <Shot src="shots/pipeline.png" url="docs/pipeline-stockflow.png" caption="Notre chaîne de livraison" style={{ flex: 1.3 }} pos="center" i={3} />
      <div className="col" style={{ width: 440 }}>
        <Point icon={Lock} t="Secrets hors du dépôt" d="Variables d'environnement" color={C('anass')} i={4} />
        <Point icon={Repeat} t="Rollback" d="Retour à la version précédente" color={C('anass')} i={5} />
        <Reveal i={6} className="card" style={{ borderColor: '#f59e0b66', padding: '20px 22px' }}>
          <h3 style={{ fontSize: 20, display: 'flex', gap: 10, alignItems: 'center' }}><Bug size={22} color="#f59e0b" />Leçon : PR #41</h3>
          <p style={{ fontSize: 16 }}>On ne déploie que main, jamais depuis une branche.</p>
        </Reveal>
      </div>
    </div>
  </>
)

/* ---------------- Sprint 3 ---------------- */
const Sprint3 = () => {
  const tasks = [
    ['S3-00', 'Instrumentation', 'chouiref', Cpu],
    ['S3-01', 'Kubernetes', 'chouiref', Boxes],
    ['S3-02', 'SonarQube', 'wissal', ShieldCheck],
    ['S3-03', 'Prometheus', 'anass', Activity],
    ['S3-04', 'Grafana', 'benchraa', LineChart],
  ]
  return (
    <>
      <Head eyebrow="Sprint 3 · DevOps" title="Exploiter comme en production" lead="5 briques, 3 scénarios réels." />
      <div className="row" style={{ marginTop: 34, gap: 16, flex: 1 }}>
        {tasks.map(([k, t, w, I], n) => (
          <Reveal key={k} i={3 + n} className="card grow" style={{ borderTop: `3px solid ${C(w)}`, textAlign: 'center', padding: '26px 16px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
            <I size={48} color={C(w)} />
            <div className="k" style={{ marginTop: 14 }}>{k}</div>
            <h3 style={{ marginTop: 4, fontSize: 24 }}>{t}</h3>
            <div className="row" style={{ gap: 8, alignItems: 'center', justifyContent: 'center', marginTop: 12, fontSize: 14 }}><Avatar id={w} size={22} /><span className="muted">{TEAM[w].short}</span></div>
          </Reveal>
        ))}
      </div>
      <Reveal i={9} className="row" style={{ marginTop: 26, gap: 16 }}>
        {[['1', 'Montée en charge', 'HPA 1 → 3 pods', '#38bdf8'], ['2', 'Pod supprimé', 'recréé en 3 s', '#38bdf8'], ['3', 'Panne totale', 'alerte en < 2,5 min', '#34d399']].map(([n, t, d, c]) => (
          <div key={n} className="card grow" style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <span style={{ width: 44, height: 44, borderRadius: 12, border: `2px solid ${c}`, display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 20, color: c, flex: 'none' }}>{n}</span>
            <div><h3 style={{ margin: 0, fontSize: 19 }}>{t}</h3><p style={{ fontSize: 15 }}>{d}</p></div>
          </div>
        ))}
      </Reveal>
    </>
  )
}

const S300 = () => (
  <>
    <Head eyebrow="S3-00 · Instrumentation" title="Mesurer avant de superviser" lead="Spring Boot Actuator + Micrometer." />
    <div className="row" style={{ marginTop: 32, flex: 1, minHeight: 0 }}>
      <div className="col" style={{ width: 560 }}>
        {[
          ['/actuator/health', 'santé de l\'app'], ['/actuator/health/liveness', 'probe Kubernetes'],
          ['/actuator/health/readiness', 'prête à servir ?'], ['/actuator/prometheus', 'métriques'],
        ].map(([e, d], k) => (
          <Reveal key={e} i={3 + k * 0.5} className="card" style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <code className="c" style={{ fontSize: 15 }}>{e}</code><span style={{ fontSize: 17 }}>{d}</span>
          </Reveal>
        ))}
      </div>
      <Terminal title="curl" i={4} style={{ flex: 1 }} fontSize={14} text={[
        '$ curl localhost:8085/actuator/health',
        '{"status":"UP"}',
        '',
        '$ curl localhost:8085/actuator/prometheus',
        'http_server_requests_seconds_count{uri="/produits"} ...',
        'jvm_memory_used_bytes{area="heap"} ...',
        'process_cpu_usage 0.97',
      ].join('\n')} />
    </div>
  </>
)

const S301 = () => (
  <>
    <Head eyebrow="S3-01 · Kubernetes" title="StockFlow orchestré par Minikube" lead="Tous les manifestes appliqués en une commande." />
    <div className="row" style={{ marginTop: 30, flex: 1, minHeight: 0 }}>
      <div className="col" style={{ width: 460 }}>
        <Terminal title="powershell" i={3} fontSize={15} text={'$ kubectl apply -k kubernetes/'} />
        {[['Deployment', 'app + probes'], ['Service', 'point d\'accès'], ['PostgreSQL', 'données persistantes'], ['HPA', '1 → 3 pods selon le CPU']].map(([t, d], k) => (
          <Reveal key={t} i={4 + k * 0.5} className="card" style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between' }}>
            <b style={{ fontSize: 18 }}>{t}</b><span className="muted" style={{ fontSize: 17 }}>{d}</span>
          </Reveal>
        ))}
      </div>
      <Shot src="shots/k8s-workloads.png" url="Dashboard Kubernetes · namespace stockflow" caption="3/3 pods StockFlow sous charge" live style={{ flex: 1 }} i={4} />
    </div>
  </>
)

const HPA = () => (
  <>
    <Head eyebrow="Scénario 1 · Autoscaling" title="Sous la charge : 1 → 2 → 3 pods" lead="25 clients pendant 5 minutes." />
    <div className="row" style={{ marginTop: 28, flex: 1, minHeight: 0 }}>
      <div className="col" style={{ width: 700 }}>
        <Terminal title="powershell — 18/12" text={hpaTerm} i={3} fontSize={14} style={{ flex: 1 }} />
        <Reveal i={5} className="row" style={{ gap: 14 }}>
          <div className="card grow"><Stat v="59 745" l="requêtes" color={C('chouiref')} i={5} /></div>
          <div className="card grow"><Stat v="0 %" l="erreurs" color="#4ade80" i={6} /></div>
        </Reveal>
      </div>
      <Shot src="shots/hpa-chart.png" url="Mesure de l'équipe" caption="3 pods atteints en 133 s" style={{ flex: 1 }} pos="center" i={4} />
    </div>
  </>
)

const SelfHeal = () => (
  <>
    <Head eyebrow="Scénario 2 · Auto-réparation" title="Un pod supprimé est recréé seul" />
    <Reveal i={2} style={{ marginTop: 26 }}>
      <Flow steps={['3 pods', 'kubectl delete pod', 'Kubernetes détecte', 'Nouveau pod en 3 s']} color={C('chouiref')} size={18} />
    </Reveal>
    <div className="row" style={{ marginTop: 28, flex: 1, minHeight: 0 }}>
      <Terminal title="powershell — 18/12" text={selfHealing} i={3} style={{ flex: 1.4 }} fontSize={14} />
      <div className="col grow">
        <Point icon={Repeat} t="État désiré : 3 pods" d="Kubernetes corrige l'écart" color={C('chouiref')} i={4} />
        <Point icon={Timer} t="3 secondes" d="Sans intervention humaine" color={C('chouiref')} i={5} />
        <Point icon={ShieldCheck} t="Zéro coupure" d="Les autres pods servent" color={C('chouiref')} i={6} />
      </div>
    </div>
  </>
)

/* ---------------- Wissal : Sonar ---------------- */
const Sonar = () => (
  <>
    <Head eyebrow="S3-02 · SonarQube + JaCoCo" title="Quality gate : Passed" lead="Analyse du code + couverture des tests." />
    <div className="row" style={{ marginTop: 30, flex: 1, minHeight: 0 }}>
      <Reveal i={3} style={{ width: 460, display: 'grid', gridTemplateColumns: '1fr 1fr', gridAutoRows: '1fr', gap: 14 }}>
        {[['88,7 %', 'couverture', '#22c55e'], ['0', 'vulnérabilité', '#22c55e'], ['0,5 %', 'duplication', '#22c55e'], ['A', 'sécurité', '#22c55e']].map(([v, l, c], k) => (
          <div key={l} className="card" style={{ display: 'flex', alignItems: 'center' }}><Stat v={v} l={l} color={c} i={3 + k * 0.5} /></div>
        ))}
      </Reveal>
      <Shot src="shots/sonar-dashboard.png" url="localhost:9000 · projet StockFlow" caption="Tableau de bord SonarQube" style={{ flex: 1 }} i={4} />
    </div>
  </>
)

const SonarScenario = () => (
  <>
    <Head eyebrow="S3-02 · Scénario qualité" title="Un bug volontaire est détecté" />
    <Reveal i={2} style={{ marginTop: 26 }}>
      <Flow steps={['Bug ajouté', 'Analyse Sonar', 'Bug Major détecté', 'Corrigé → Fixed']} color={C('wissal')} size={18} />
    </Reveal>
    <div className="row" style={{ marginTop: 28, flex: 1, minHeight: 0 }}>
      <Shot src="shots/sonar-tempbug.png" url="SonarQube · Issues" caption="NullPointerException détectée dans TempBug.java" style={{ flex: 1 }} i={3} />
      <Shot src="shots/jacoco.png" url="Rapport JaCoCo" caption="92 % des instructions couvertes" live style={{ flex: 1 }} i={4} />
    </div>
  </>
)

/* ---------------- Anass : Prometheus ---------------- */
const Prom = () => (
  <>
    <Head eyebrow="S3-03 · Prometheus" title="Collecte toutes les 15 s, 5 alertes" />
    <div className="row" style={{ marginTop: 32, flex: 1, minHeight: 0 }}>
      <div className="col" style={{ width: 560 }}>
        {[
          ['StockFlowDown', 'application injoignable', '#ef4444'], ['HighErrorRate', '> 5 % d\'erreurs', '#f59e0b'],
          ['HighLatencyP95', '> 0,5 s', '#f59e0b'], ['HighRequestRate', '> 100 req/s', '#f59e0b'], ['HighHeapUsage', 'mémoire > 85 %', '#f59e0b'],
        ].map(([a, d, c], k) => (
          <Reveal key={a} i={3 + k * 0.4} className="card" style={{ padding: '15px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderLeft: `3px solid ${c}` }}>
            <b style={{ fontSize: 18 }}>{a}</b><span className="muted" style={{ fontSize: 16 }}>{d}</span>
          </Reveal>
        ))}
      </div>
      <Shot src="shots/prom-targets.png" url="localhost:9090/targets" caption="Cibles collectées : UP" live style={{ flex: 1 }} i={4} />
    </div>
  </>
)

const PromQL = () => (
  <>
    <Head eyebrow="S3-03 · PromQL" title="La charge vue par Prometheus" />
    <div className="row" style={{ marginTop: 32, flex: 1, minHeight: 0 }}>
      <Shot src="shots/prom-graph-rps.png" url="Requêtes par seconde" caption="Jusqu'à ~240 req/s" live style={{ flex: 1 }} i={3} />
      <Shot src="shots/prom-graph-p95.png" url="Latence p95" caption="Temps de réponse sous charge" live style={{ flex: 1 }} i={4} />
    </div>
  </>
)

const Panne = () => (
  <>
    <Head eyebrow="Scénario 3 · Panne" title="Application coupée → alerte" />
    <Reveal i={2} style={{ marginTop: 26 }}>
      <Flow steps={['0 pod', 'pending', 'FIRING', 'Rétabli']} color={C('anass')} size={18} />
    </Reveal>
    <div className="row" style={{ marginTop: 28, flex: 1, minHeight: 0 }}>
      <Terminal title="powershell — 18/12" text={panne} i={3} fontSize={12} style={{ width: 760 }} />
      <Shot src="shots/prom-alerts-panne.png" url="localhost:9090/alerts" caption="StockFlowDown : FIRING" live style={{ flex: 1 }} fit="contain" i={4} />
    </div>
  </>
)

/* ---------------- Benchraa : Grafana ---------------- */
const Grafana = () => (
  <>
    <Head eyebrow="S3-04 · Grafana" title="Tout voir d'un coup d'œil" lead="Dashboard et alertes versionnés dans Git." />
    <div className="row" style={{ marginTop: 28, flex: 1, minHeight: 0 }}>
      <div className="col" style={{ width: 400 }}>
        <Point icon={Activity} t="État & trafic" d="req/s · erreurs · latence" color={C('benchraa')} i={3} />
        <Point icon={Cpu} t="Ressources" d="CPU · mémoire · base" color={C('benchraa')} i={4} />
        <Point icon={GitBranch} t="« As code »" d="Prêt sans un clic" color={C('benchraa')} i={5} />
      </div>
      <Shot src="shots/grafana-dashboard.png" url="localhost:3000 · StockFlow" caption="Pic de charge, coupure, retour à la normale" live style={{ flex: 1 }} i={4} />
    </div>
  </>
)

const GrafanaAlert = () => (
  <>
    <Head eyebrow="S3-04 · Alerting" title="Pendant la panne : HORS LIGNE" />
    <div className="row" style={{ marginTop: 32, flex: 1, minHeight: 0 }}>
      <Shot src="shots/grafana-panne.png" url="localhost:3000 · 15:36" caption="La panne est visible immédiatement" live style={{ flex: 1.4 }} i={3} />
      <div className="col grow">
        {[['Injoignable', '2 min'], ['Erreurs 5xx', '5 min'], ['Latence', '5 min'], ['Mémoire JVM', '10 min']].map(([t, d], k) => (
          <Reveal key={t} i={4 + k * 0.5} className="card" style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', borderLeft: `3px solid ${C('benchraa')}` }}>
            <b style={{ fontSize: 18 }}>{t}</b><span className="muted" style={{ fontSize: 17 }}>{d}</span>
          </Reveal>
        ))}
        <Reveal i={6} className="dim" style={{ fontSize: 15, textAlign: 'center' }}>4 règles Grafana + 5 Prometheus</Reveal>
      </div>
    </div>
  </>
)

/* ---------------- Toute l'équipe ---------------- */
const Bilan = () => (
  <>
    <Head eyebrow="Bilan" title="Ce que nous retenons" />
    <div className="row" style={{ marginTop: 32, gap: 16 }}>
      {[['51', 'tickets', '#38bdf8'], ['44', 'PR', '#a78bfa'], ['365', 'tests', '#f472b6'], ['88,7 %', 'couverture', '#22c55e'], ['1 → 3', 'pods auto', '#38bdf8'], ['2,5 min', 'détection panne', '#34d399']].map(([v, l, c], k) => (
        <div key={l} className="card grow" style={{ padding: 20 }}><Stat v={v} l={l} color={c} i={2 + k * 0.4} /></div>
      ))}
    </div>
    <div className="row" style={{ marginTop: 24 }}>
      <Reveal i={5} className="card grow">
        <h3 style={{ fontSize: 22 }}>Réussites</h3>
        <ul className="clean" style={{ marginTop: 16, gap: 14 }}>
          {['Traçabilité ticket → PR', 'Tout « as code »', 'Scénarios rejouables'].map((x) => <Li key={x} color="#22c55e"><span style={{ fontSize: 18, color: 'var(--text)' }}>{x}</span></Li>)}
        </ul>
      </Reveal>
      <Reveal i={6} className="card grow">
        <h3 style={{ fontSize: 22 }}>Difficultés</h3>
        <ul className="clean" style={{ marginTop: 16, gap: 14 }}>
          {['Déploiement trop tôt (PR #41)', 'Minikube : 2 CPU / 3 Go', 'Ports déjà occupés'].map((x) => <Li key={x} color="#f59e0b" icon={Bug}><span style={{ fontSize: 18, color: 'var(--text)' }}>{x}</span></Li>)}
        </ul>
      </Reveal>
      <Reveal i={7} className="card grow">
        <h3 style={{ fontSize: 22 }}>Prochaines étapes</h3>
        <ul className="clean" style={{ marginTop: 16, gap: 14 }}>
          {['Sonar dans la CI', 'Prometheus dans le cluster', 'Alertes par e-mail / Slack'].map((x) => <Li key={x} icon={ArrowRight}><span style={{ fontSize: 18, color: 'var(--text)' }}>{x}</span></Li>)}
        </ul>
      </Reveal>
    </div>
  </>
)

const Liens = () => {
  const items = [
    { t: 'Application', u: LINKS.prod, d: 'stockflow.prod.page', I: Globe, c: '#34d399' },
    { t: 'Backlog Jira', u: LINKS.jira, d: 'projet SAD', I: ClipboardList, c: '#38bdf8' },
    { t: 'Code GitHub', u: LINKS.github, d: 'devopsappproject/StockFlow', I: GitBranch, c: '#a78bfa' },
  ]
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Head eyebrow="Merci" title="Merci ! Des questions ?" />
      <div className="row" style={{ marginTop: 44, gap: 24 }}>
        {items.map((x, k) => (
          <Reveal key={x.t} i={3 + k} className="card grow" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, padding: 30, borderTop: `3px solid ${x.c}` }}>
            <div style={{ background: 'white', padding: 14, borderRadius: 14 }}><QRCodeSVG value={x.u} size={200} /></div>
            <div style={{ textAlign: 'center' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center', fontSize: 22 }}><x.I size={20} color={x.c} />{x.t}</h3>
              <a href={x.u} target="_blank" rel="noreferrer" className="mono" style={{ fontSize: 14, color: 'var(--muted)' }}>{x.d}</a>
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal i={7} className="row" style={{ marginTop: 'auto', marginBottom: 10, gap: 14, justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }}>
        {Object.keys(TEAM).map((id) => <span key={id} className="tag" style={{ padding: '6px 12px 6px 6px', fontSize: 14 }}><Avatar id={id} size={22} />{TEAM[id].name}</span>)}
        <span className="dim" style={{ marginLeft: 10 }}>· Encadrante : Madame Boukil</span>
      </Reveal>
    </div>
  )
}

/* ======================================================================= */
export const SLIDES = [
  { title: 'StockFlow', section: 'Introduction', render: Cover },
  { title: 'Sommaire', section: 'Introduction', render: Agenda },
  { title: 'Contexte', section: 'Introduction', speaker: 'chouiref', render: Contexte },
  { title: 'Scrum & Jira', section: 'Organisation', speaker: 'chouiref', render: Scrum },
  { title: 'Backlog Jira', section: 'Organisation', speaker: 'chouiref', render: Backlog },
  { title: 'Feuille de route', section: 'Organisation', speaker: 'benchraa', render: Roadmap },
  { title: 'Sprint 1', section: 'Sprint 1', speaker: 'benchraa', render: Sprint1 },
  { title: 'Workflow Git', section: 'Sprint 1', speaker: 'benchraa', render: GitFlow },
  { title: 'Graphe Git', section: 'Sprint 1', speaker: 'benchraa', render: GitGraphSlide },
  { title: 'Tests', section: 'Sprint 2', speaker: 'wissal', render: Tests },
  { title: 'GitHub Actions', section: 'Sprint 2', speaker: 'wissal', render: Pipelines },
  { title: 'Docker', section: 'Sprint 2', speaker: 'anass', render: Docker },
  { title: 'Livraison continue', section: 'Sprint 2', speaker: 'anass', render: CD },
  { title: 'Sprint 3', section: 'Sprint 3', speaker: 'wissal', render: Sprint3 },
  { title: 'SonarQube', section: 'Sprint 3 · Qualité', speaker: 'wissal', render: Sonar },
  { title: 'Scénario qualité', section: 'Sprint 3 · Qualité', speaker: 'wissal', render: SonarScenario },
  { title: 'Kubernetes', section: 'Sprint 3 · Orchestration', speaker: 'chouiref', render: S301 },
  { title: 'Scénario HPA', section: 'Sprint 3 · Orchestration', speaker: 'chouiref', render: HPA },
  { title: 'Auto-réparation', section: 'Sprint 3 · Orchestration', speaker: 'chouiref', render: SelfHeal },
  { title: 'Instrumentation', section: 'Sprint 3 · Supervision', speaker: 'anass', render: S300 },
  { title: 'Prometheus', section: 'Sprint 3 · Supervision', speaker: 'anass', render: Prom },
  { title: 'PromQL', section: 'Sprint 3 · Supervision', speaker: 'anass', render: PromQL },
  { title: 'Scénario panne', section: 'Sprint 3 · Supervision', speaker: 'anass', render: Panne },
  { title: 'Grafana', section: 'Sprint 3 · Supervision', speaker: 'benchraa', render: Grafana },
  { title: 'Alerting Grafana', section: 'Sprint 3 · Supervision', speaker: 'benchraa', render: GrafanaAlert },
  { title: 'Bilan', section: 'Conclusion', render: Bilan },
  { title: 'Merci', section: 'Conclusion', render: Liens },
]
