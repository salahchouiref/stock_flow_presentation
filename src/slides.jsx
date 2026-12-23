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
// Carte « icône + titre + une phrase »
const Point = ({ icon: I, t, d, color = 'var(--accent)', i = 4 }) => (
  <Reveal i={i} className="card point">
    <I size={34} color={color} style={{ flex: 'none' }} />
    <div><h3>{t}</h3>{d && <p>{d}</p>}</div>
  </Reveal>
)
// Ligne « nom + explication »
const Line = ({ t, d, color = 'var(--line-2)', code, i = 4 }) => (
  <Reveal i={i} className="card line" style={{ borderLeft: `4px solid ${color}` }}>
    {code ? <code className="c">{t}</code> : <b>{t}</b>}<span>{d}</span>
  </Reveal>
)
// Chaîne d'étapes reliées par des flèches
const Flow = ({ steps, color = 'var(--accent)', i = 2 }) => (
  <Reveal i={i} className="flow">
    {steps.map((s, k) => (
      <span key={s} className="step">
        <motion.span initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + k * 0.1 }}
          className="tag" style={{ borderColor: color }}>{s}</motion.span>
        {k < steps.length - 1 && <ArrowRight size={20} color="var(--dim)" />}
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

// Sorties réelles du 18/12, sans commentaires ni ligne d'attente
const panneTerm = panne.split('\n').filter((l) => !l.startsWith('Waiting')).map((l) => l.replace(/\s+#.*$/, '')).join('\n')

const byMember = Object.keys(TEAM).map((id) => ({
  id, n: jiraData.filter((j) => JIRA_MEMBER[j.assignee] === id).length,
}))

/* ======================================================================= */

const Cover = () => (
  <div className="fill" style={{ justifyContent: 'center' }}>
    <Reveal i={0}><span className="eyebrow"><span className="bar" />Projet DevOps</span></Reveal>
    <Reveal i={1}>
      <h1 className="hero" style={{ margin: '18px 0 0', letterSpacing: '-0.045em', lineHeight: 0.95, fontWeight: 800 }}>
        Stock<span style={{ background: 'linear-gradient(90deg,#38bdf8,#a78bfa,#f472b6)', WebkitBackgroundClip: 'text', color: 'transparent' }}>Flow</span>
      </h1>
    </Reveal>
    <Reveal i={2} as="p" className="lead hero-lead">Comment nous avons planifié, testé, déployé et surveillé une application.</Reveal>
    <Reveal i={3} className="row cards team" style={{ marginTop: 52, gap: 14 }}>
      {Object.entries(TEAM).map(([id, m]) => (
        <div key={id} className="card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12, borderColor: `${m.color}55` }}>
          <Avatar id={id} size={38} />
          <div style={{ fontWeight: 650, fontSize: 18 }}>{m.name}</div>
        </div>
      ))}
    </Reveal>
    <Reveal i={4} className="row" style={{ marginTop: 36, gap: 14, columnGap: 28, flexWrap: 'wrap', alignItems: 'center', color: 'var(--muted)', fontSize: 20 }}>
      <span>Encadrante : <b style={{ color: 'var(--text)' }}>Madame Boukil</b></span>
      <span>Décembre 2026</span>
      <a href={LINKS.prod} target="_blank" rel="noreferrer" className="tag ok" style={{ textDecoration: 'none', fontSize: 18 }}><Globe size={18} />stockflow.prod.page</a>
    </Reveal>
  </div>
)

const Agenda = () => {
  const parts = [
    { id: 'chouiref', t: ['Le projet et ses objectifs', 'Scrum et backlog Jira', 'Kubernetes : 2 scénarios'] },
    { id: 'benchraa', t: ['Les 3 sprints', 'Travail avec Git et GitHub', 'Tableau de bord Grafana'] },
    { id: 'wissal', t: ['Tests automatisés', 'Pipelines GitHub Actions', 'Qualité avec SonarQube'] },
    { id: 'anass', t: ['Docker et mise en ligne', 'Métriques et Prometheus', 'Scénario de panne'] },
  ]
  const groups = []
  SLIDES.forEach((sl) => {
    const name = sl.section.split(' · ')[0]
    const last = groups[groups.length - 1]
    if (last?.name === name) last.items.push(sl)
    else groups.push({ name, items: [sl] })
  })
  return (
    <>
      <Head eyebrow="Sommaire" title="Qui présente quoi ?" />
      <div className="row cards wide" style={{ marginTop: 40, gap: 20 }}>
        {parts.map((p, k) => (
          <Reveal key={p.id} i={2 + k} className="card grow" style={{ borderTop: `3px solid ${C(p.id)}`, padding: 26 }}>
            <div className="row" style={{ alignItems: 'center', gap: 12, marginBottom: 22 }}>
              <Avatar id={p.id} size={46} />
              <h3 style={{ margin: 0 }}>{TEAM[p.id].name}</h3>
            </div>
            <ul className="clean">{p.t.map((x) => <Li key={x} color={C(p.id)} icon={ArrowRight}>{x}</Li>)}</ul>
          </Reveal>
        ))}
      </div>
      <Reveal i={7} className="card" style={{ marginTop: 26, padding: '22px 26px' }}>
        <h3 style={{ marginBottom: 16 }}>Ordre de passage</h3>
        <div className="row" style={{ gap: 4 }}>
          {groups.map((g) => (
            <div key={g.name} style={{ flex: g.items.length, minWidth: 0 }}>
              <div className="row" style={{ gap: 4 }}>
                {g.items.map((sl) => <div key={sl.title} title={sl.title} style={{ flex: 1, height: 32, borderRadius: 6, background: sl.speaker ? C(sl.speaker) : 'var(--line-2)' }} />)}
              </div>
              <div className="order-label">{g.name}</div>
            </div>
          ))}
        </div>
      </Reveal>
    </>
  )
}

const Contexte = () => (
  <>
    <Head eyebrow="Contexte" title="Une application simple, une chaîne DevOps complète" lead="StockFlow gère les stocks, les fournisseurs et les commandes d'une entreprise." />
    <div className="row split">
      <div className="col" style={{ width: 620, gap: 12 }}>
        {[
          [ClipboardList, 'Planifier', 'Scrum et Jira'], [GitBranch, 'Collaborer', 'Git et Pull Requests'], [FlaskConical, 'Tester', 'GitHub Actions'],
          [Container, 'Livrer', 'Docker et blitz.cloud'], [Boxes, 'Orchestrer', 'Kubernetes'], [Activity, 'Surveiller', 'Prometheus et Grafana'],
        ].map(([I, t, d], k) => (
          <Reveal key={t} i={3 + k * 0.5} className="card line">
            <b className="row" style={{ gap: 14, alignItems: 'center' }}><I size={26} color={C('chouiref')} />{t}</b><span>{d}</span>
          </Reveal>
        ))}
      </div>
      <Shot src="shots/app-prod.png" url="https://stockflow.prod.page/login" caption="L'application est en ligne et accessible à tous" live style={{ flex: 1 }} i={4} />
    </div>
  </>
)

const Scrum = () => {
  const types = [
    { k: 'US', l: 'besoins utilisateur', n: jiraData.filter((j) => j.summary.startsWith('US')).length, c: '#38bdf8' },
    { k: 'TECH', l: 'tâches techniques', n: jiraData.filter((j) => j.summary.startsWith('TECH')).length, c: '#a78bfa' },
    { k: 'TEST', l: 'tests et pipelines', n: jiraData.filter((j) => j.summary.startsWith('TEST')).length, c: '#f472b6' },
    { k: 'S3', l: 'tâches DevOps', n: jiraData.filter((j) => j.summary.startsWith('[S3')).length, c: '#34d399' },
  ]
  const max = Math.max(...byMember.map((b) => b.n))
  return (
    <>
      <Head eyebrow="Organisation" title="Tout le travail est suivi dans Jira" lead="Chaque besoin devient un ticket, attribué à un membre de l'équipe." />
      <div className="row split">
        <Reveal i={3} className="card" style={{ width: 600, display: 'flex', flexDirection: 'column', gap: 30 }}>
          <div className="row" style={{ gap: '16px 48px', flexWrap: 'wrap' }}>
            <Stat v={jiraData.length} l="tickets" i={3} />
            <Stat v="3" l="sprints" i={4} />
            <Stat v="4" l="membres" i={5} />
          </div>
          <div className="col" style={{ gap: 18 }}>
            {types.map((t, k) => (
              <div key={t.k} className="row bar-row">
                <span className="bar-label"><b>{t.n}</b> <span className="muted">{t.l}</span></span>
                <div className="bar-track">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${(t.n / 36) * 100}%` }} transition={{ delay: 0.4 + k * 0.08, duration: 0.8 }} style={{ height: '100%', background: t.c, borderRadius: 7 }} />
                </div>
              </div>
            ))}
          </div>
          <div><h3 style={{ marginBottom: 14 }}>La vie d'un ticket</h3><Flow steps={['À faire', 'En cours', 'En revue', 'Terminé']} i={6} /></div>
        </Reveal>
        <Reveal i={4} className="card grow">
          <h3>Nombre de tickets par membre</h3>
          <div className="col" style={{ gap: 34, marginTop: 34 }}>
            {byMember.map((b, k) => (
              <div key={b.id} className="row bar-row">
                <Avatar id={b.id} size={40} />
                <span className="bar-label">{TEAM[b.id].name}</span>
                <div className="bar-track">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${(b.n / max) * 100}%` }} transition={{ delay: 0.5 + k * 0.1, duration: 0.8 }} style={{ height: '100%', background: C(b.id), borderRadius: 7 }} />
                </div>
                <b style={{ width: 34, textAlign: 'right', fontSize: 24 }}>{b.n}</b>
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
    <Head eyebrow="Backlog Jira" title="Notre backlog : 51 tickets réels" lead="Export du 05/12. Les derniers tickets du sprint 3 ont été terminés le 08/12." />
    <Reveal i={3} className="backlog"><JiraBacklog /></Reveal>
  </>
)

const Roadmap = () => {
  const sprints = [
    { n: 1, d: '10 → 22 nov.', t: 'Développer', c: '#38bdf8', icon: Layers, items: ['41 tickets réalisés', 'Produits, stock, commandes', 'Comptes, alertes, exports'] },
    { n: 2, d: '23 → 29 nov.', t: 'Tester et livrer', c: '#f472b6', icon: FlaskConical, items: ['365 tests automatisés', 'Pipelines GitHub Actions', 'Mise en ligne sur blitz.cloud'] },
    { n: 3, d: '2 → 8 déc.', t: 'Exploiter', c: '#34d399', icon: Activity, items: ['Kubernetes : tenir la charge', 'SonarQube : mesurer la qualité', 'Prometheus et Grafana : surveiller'] },
  ]
  return (
    <>
      <Head eyebrow="Feuille de route" title="Trois sprints, trois objectifs" lead="Construire l'application, la rendre fiable, puis la faire tourner comme en production." />
      <div className="row stack" style={{ marginTop: 50, gap: 24, position: 'relative' }}>
        <motion.div className="roadline" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.3, duration: 1 }}
          style={{ position: 'absolute', top: 40, left: 40, right: 40, height: 2, background: 'linear-gradient(90deg,#38bdf8,#f472b6,#34d399)', transformOrigin: 'left' }} />
        {sprints.map((s, k) => (
          <Reveal key={s.n} i={3 + k} className="grow col" style={{ gap: 20 }}>
            <div style={{ width: 80, height: 80, borderRadius: 22, background: '#0b1120', border: `2px solid ${s.c}`, display: 'grid', placeItems: 'center', zIndex: 1 }}>
              <s.icon size={34} color={s.c} />
            </div>
            <div className="card" style={{ borderTop: `3px solid ${s.c}`, padding: 28 }}>
              <div className="k">SPRINT {s.n} · {s.d}</div>
              <h3 style={{ fontSize: 32, margin: '8px 0 20px' }}>{s.t}</h3>
              <ul className="clean">{s.items.map((x) => <Li key={x} color={s.c}>{x}</Li>)}</ul>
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
    { n: 'Controller', d: 'reçoit la demande', c: '#38bdf8' }, { n: 'Service', d: 'applique les règles métier', c: '#a78bfa' },
    { n: 'Repository', d: 'lit et écrit les données', c: '#f472b6' }, { n: 'PostgreSQL', d: 'conserve les données', c: '#34d399' },
  ]
  const modules = [
    ['Authentification', 'benchraa'], ['Produits', 'wissal'], ['Fournisseurs', 'anass'], ['Stock', 'anass'],
    ['Commandes', 'chouiref'], ['Alertes', 'chouiref'], ['Tableau de bord', 'benchraa'], ['Exports CSV', 'benchraa'],
  ]
  return (
    <>
      <Head eyebrow="Sprint 1 · Développement" title="Construire l'application" lead="Une architecture en quatre couches, et des modules répartis entre nous." />
      <div className="row split">
        <Reveal i={3} className="card" style={{ width: 420, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          {layers.map((l, k) => (
            <div key={l.n}>
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + k * 0.12 }}
                style={{ border: `1px solid ${l.c}66`, background: `${l.c}14`, borderRadius: 12, padding: '16px', textAlign: 'center', fontSize: 22, fontWeight: 650 }}>
                {l.n}<div className="muted" style={{ fontSize: 17, fontWeight: 450, marginTop: 2 }}>{l.d}</div>
              </motion.div>
              {k < 3 && <div style={{ height: 22, width: 2, background: 'var(--line-2)', margin: '0 auto' }} />}
            </div>
          ))}
        </Reveal>
        <div className="grow col">
          <Reveal i={4} className="duo" style={{ flex: 1 }}>
            {modules.map(([m, who], k) => (
              <motion.div key={m} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + k * 0.05 }}
                className="card" style={{ borderLeft: `3px solid ${C(who)}`, display: 'flex', alignItems: 'center', gap: 14, padding: '12px 20px' }}>
                <Avatar id={who} size={34} /><span style={{ fontSize: 21, fontWeight: 600 }}>{m}</span>
              </motion.div>
            ))}
          </Reveal>
          <Reveal i={5} className="row cards" style={{ gap: 16 }}>
            <div className="card grow"><Stat v="41" l="tickets livrés" color="#38bdf8" i={5} /></div>
            <div className="card grow"><Stat v="32" l="PR fusionnées" color="#a78bfa" i={6} /></div>
            <div className="card grow"><Stat v="12 j" l="de développement" i={7} /></div>
          </Reveal>
        </div>
      </div>
    </>
  )
}

const GitFlow = () => (
  <>
    <Head eyebrow="Workflow Git" title="Le même chemin pour chaque modification" />
    <Flow steps={['Ticket Jira', 'Branche', 'Pull Request', 'Relecture', 'Tests', 'Fusion dans main']} color={C('benchraa')} />
    <div className="row split">
      <div className="col" style={{ width: 540 }}>
        <Line code t="feature/" d="nouvelle fonctionnalité" color="#38bdf8" i={3} />
        <Line code t="hotfix/" d="correction" color="#f59e0b" i={3.5} />
        <Line code t="test/" d="tests et qualité" color="#f472b6" i={4} />
        <Line code t="setup/" d="pipelines et déploiement" color="#34d399" i={4.5} />
        <Reveal i={5} className="row cards" style={{ gap: 14 }}>
          <div className="card grow"><Stat v="108" l="commits" i={4} /></div>
          <div className="card grow"><Stat v="44" l="PR fusionnées" i={5} /></div>
        </Reveal>
      </div>
      <Shot src="shots/gh-pulls.png" url="github.com/devopsappproject/StockFlow/pulls" caption="Nos Pull Requests (PR) : des demandes de fusion à relire" live style={{ flex: 1 }} i={4} />
    </div>
  </>
)

const GitGraphSlide = () => (
  <>
    <Head eyebrow="Graphe Git" title="44 branches fusionnées dans main" lead="Chaque arc est une branche qui rejoint le code principal." />
    <Reveal i={3} className="card gitcard"><GitGraph /></Reveal>
    <Reveal i={4} className="row cards" style={{ marginTop: 22, gap: 16 }}>
      {[['Sprint 1 : 32 PR', 'les fonctionnalités'], ['Sprint 2 : 8 PR', 'les tests et les pipelines'], ['Sprint 3 : 4 PR', 'les outils DevOps']].map(([t, d]) => (
        <div key={t} className="card grow" style={{ textAlign: 'center' }}><h3>{t}</h3><p>{d}</p></div>
      ))}
    </Reveal>
  </>
)

/* ---------------- Wissal : Sprint 2 ---------------- */
const Tests = () => (
  <>
    <Head eyebrow="Sprint 2 · Tests" title="365 tests automatisés, aucun échec" lead="Ils vérifient que chaque modification ne casse rien." />
    <div className="row split">
      <Reveal i={3} className="card" style={{ width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
        {[
          { w: '58%', t: 'Tests manuels', s: "l'application dans le navigateur", c: '#f59e0b' },
          { w: '78%', t: "Tests d'intégration", s: 'plusieurs composants ensemble', c: '#a78bfa' },
          { w: '100%', t: 'Tests unitaires', s: 'une seule règle à la fois', c: '#f472b6' },
        ].map((l, k) => (
          <motion.div key={k} initial={{ opacity: 0, scaleX: 0.6 }} animate={{ opacity: 1, scaleX: 1 }} transition={{ delay: 0.5 + (2 - k) * 0.15 }}
            style={{ width: l.w, padding: '24px 10px', textAlign: 'center', borderRadius: 12, background: `${l.c}18`, border: `1px solid ${l.c}66` }}>
            <div style={{ fontWeight: 700, fontSize: 23 }}>{l.t}</div><div className="muted" style={{ fontSize: 18 }}>{l.s}</div>
          </motion.div>
        ))}
      </Reveal>
      <div className="col grow">
        <Terminal title="mvn verify" i={4} text={[
          '$ mvn -B -ntp verify',
          '[INFO] Tests run: 365, Failures: 0, Errors: 0',
          '[INFO] BUILD SUCCESS',
        ].join('\n')} />
        <Reveal i={5} className="card">
          <h3>Chaque membre a testé un module</h3>
          <div className="row" style={{ gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
            {[['Catalogue', 'wissal'], ['Stock et alertes', 'anass'], ['Authentification', 'benchraa'], ['Commandes', 'chouiref']].map(([l, w]) => (
              <span key={l} className="tag" style={{ borderColor: `${C(w)}88` }}><Avatar id={w} size={26} />{l}</span>
            ))}
          </div>
        </Reveal>
        <Point icon={Lock} t="Aucun risque pour les vraies données" d="Les tests utilisent une base temporaire en mémoire." color={C('wissal')} i={6} />
      </div>
    </div>
  </>
)

const Pipelines = () => (
  <>
    <Head eyebrow="Sprint 2 · Intégration continue" title="GitHub teste le code à chaque Pull Request" />
    <Flow steps={['Pull Request', 'Préparation Java 21', 'Tests unitaires', "Tests d'intégration", 'Rapports']} color={C('wissal')} />
    <div className="row split">
      <div className="col" style={{ width: 520 }}>
        <Point icon={FlaskConical} t="Un pipeline par module" d="Seul le module modifié est testé : c'est plus rapide." color={C('wissal')} i={3} />
        <Point icon={ShieldCheck} t="Un résultat visible par tous" d="Vert ou rouge, directement dans la Pull Request." color={C('wissal')} i={4} />
        <Point icon={ClipboardList} t="Des rapports conservés" d="Même en cas d'échec, pour trouver la cause." color={C('wissal')} i={5} />
      </div>
      <Shot src="shots/gh-actions.png" url="github.com/devopsappproject/StockFlow/actions" caption="38 exécutions de nos pipelines sur GitHub Actions" live style={{ flex: 1 }} i={4} />
    </div>
  </>
)

/* ---------------- Anass : Docker & CD ---------------- */
const Docker = () => (
  <>
    <Head eyebrow="Conteneurisation" title="Une même recette Docker partout" lead="Docker emballe l'application avec tout ce qu'il lui faut pour démarrer." />
    <div className="row split">
      <Reveal i={3} className="card" style={{ width: 640, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 18 }}>
        <div style={{ border: '1px dashed var(--line-2)', borderRadius: 14, padding: 24 }}>
          <div className="k">ÉTAPE 1 · CONSTRUIRE</div>
          <div style={{ fontSize: 24, fontWeight: 650, marginTop: 8 }}>Maven compile le code</div>
          <p>Résultat : un seul fichier, app.jar</p>
        </div>
        <div style={{ textAlign: 'center' }}><ArrowRight size={30} color="var(--dim)" style={{ transform: 'rotate(90deg)' }} /></div>
        <div style={{ border: `1px solid ${C('anass')}`, background: `${C('anass')}12`, borderRadius: 14, padding: 24 }}>
          <div className="k">ÉTAPE 2 · EXÉCUTER</div>
          <div style={{ fontSize: 24, fontWeight: 650, marginTop: 8 }}>Java + app.jar, rien de plus</div>
          <p>Les outils de compilation ne sont pas livrés</p>
        </div>
      </Reveal>
      <div className="col grow">
        <Point icon={Layers} t="Légère" d="Seul le nécessaire est dans l'image finale." color={C('anass')} i={4} />
        <Point icon={Lock} t="Sécurisée" d="Pas de droits administrateur, aucun mot de passe inclus." color={C('anass')} i={5} />
        <Point icon={HeartPulse} t="Contrôlée" d="Docker vérifie régulièrement que l'application répond." color={C('anass')} i={6} />
        <Point icon={Container} t="Facile à lancer" d="Docker Compose démarre l'application et sa base." color={C('anass')} i={7} />
      </div>
    </div>
  </>
)

const CD = () => (
  <>
    <Head eyebrow="Livraison continue" title="Du code fusionné au site en ligne" />
    <Flow steps={['Fusion dans main', "Construction de l'image", 'Connexion à la base', 'stockflow.prod.page']} color={C('anass')} />
    <div className="row split">
      <Shot src="shots/pipeline.png" url="docs/pipeline-stockflow.png" caption="Notre chaîne de livraison, de l'écriture du code à la mise en ligne" style={{ flex: 1 }} pos="center" i={3} />
      <div className="col" style={{ width: 520 }}>
        <Point icon={Lock} t="Mots de passe protégés" d="Ils ne sont jamais écrits dans le dépôt GitHub." color={C('anass')} i={4} />
        <Point icon={Repeat} t="Retour arrière possible" d="On peut remettre en ligne la version précédente." color={C('anass')} i={5} />
        <Point icon={Bug} t="Leçon apprise (PR #41)" d="Une branche ne doit pas déployer : seul main part en ligne." color="#f59e0b" i={6} />
      </div>
    </div>
  </>
)

/* ---------------- Sprint 3 ---------------- */
const Sprint3 = () => {
  const tasks = [
    ['Actuator', "expose l'état de l'application", 'chouiref', Cpu],
    ['Kubernetes', 'fait tourner et répare', 'chouiref', Boxes],
    ['SonarQube', 'contrôle la qualité du code', 'wissal', ShieldCheck],
    ['Prometheus', 'collecte et alerte', 'anass', Activity],
    ['Grafana', 'affiche en temps réel', 'benchraa', LineChart],
  ]
  return (
    <>
      <Head eyebrow="Sprint 3 · DevOps" title="Faire tourner StockFlow comme en production" lead="Cinq outils, chacun avec un rôle précis, et trois scénarios pour les tester." />
      <div className="row cards" style={{ marginTop: 34, gap: 16, flex: 1 }}>
        {tasks.map(([t, d, w, I], n) => (
          <Reveal key={t} i={3 + n} className="card grow" style={{ borderTop: `3px solid ${C(w)}`, textAlign: 'center', padding: '26px 16px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
            <I size={48} color={C(w)} />
            <h3 style={{ marginTop: 18, fontSize: 26 }}>{t}</h3>
            <p>{d}</p>
            <div className="row" style={{ gap: 8, alignItems: 'center', justifyContent: 'center', marginTop: 18, fontSize: 17 }}><Avatar id={w} size={28} /><span className="muted">{TEAM[w].short}</span></div>
          </Reveal>
        ))}
      </div>
      <Reveal i={9} className="row cards wide" style={{ marginTop: 26, gap: 16 }}>
        {[['1', 'Beaucoup de visiteurs', 'passage de 1 à 3 copies', '#38bdf8'], ['2', 'Une copie supprimée', 'recréée en 3 secondes', '#38bdf8'], ['3', 'Panne totale', 'alerte en moins de 2,5 min', '#34d399']].map(([n, t, d, c]) => (
          <div key={n} className="card grow" style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <span style={{ width: 44, height: 44, borderRadius: 12, border: `2px solid ${c}`, display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 20, color: c, flex: 'none' }}>{n}</span>
            <div><h3 style={{ margin: 0 }}>{t}</h3><p>{d}</p></div>
          </div>
        ))}
      </Reveal>
    </>
  )
}

const S300 = () => (
  <>
    <Head eyebrow="Spring Boot Actuator" title="L'application donne de ses nouvelles" lead="Quatre adresses que Kubernetes et Prometheus consultent en continu." />
    <div className="row split">
      <div className="col" style={{ width: 700 }}>
        <Line code t="/actuator/health" d="l'application va-t-elle bien ?" color={C('anass')} i={3} />
        <Line code t="/actuator/health/liveness" d="faut-il la redémarrer ?" color={C('anass')} i={3.5} />
        <Line code t="/actuator/health/readiness" d="peut-elle servir ?" color={C('anass')} i={4} />
        <Line code t="/actuator/prometheus" d="toutes ses mesures" color={C('anass')} i={4.5} />
      </div>
      <Terminal title="curl" i={4} style={{ flex: 1 }} text={[
        '$ curl localhost:8085/actuator/health',
        '{"status":"UP"}',
        '',
        '$ curl localhost:8085/actuator/prometheus',
        'http_server_requests_seconds_count ...',
        'jvm_memory_used_bytes{area="heap"} ...',
        'process_cpu_usage 0.97',
      ].join('\n')} />
    </div>
  </>
)

const S301 = () => (
  <>
    <Head eyebrow="Kubernetes avec Minikube" title="Kubernetes gère nos conteneurs" lead="Un « pod » est une copie de l'application en cours d'exécution." />
    <div className="row split">
      <div className="col" style={{ width: 600 }}>
        <Terminal title="Une seule commande pour tout installer" i={3} text={'$ kubectl apply -k kubernetes/'} />
        <Line t="Deployment" d="garde les pods en vie" color={C('chouiref')} i={4} />
        <Line t="Service" d="répartit les visiteurs entre les pods" color={C('chouiref')} i={4.5} />
        <Line t="PostgreSQL" d="conserve les données" color={C('chouiref')} i={5} />
        <Line t="HPA" d="ajoute des pods si le CPU dépasse 60 %" color={C('chouiref')} i={5.5} />
      </div>
      <Shot src="shots/k8s-workloads.png" url="Dashboard Kubernetes · namespace stockflow" caption="3 pods StockFlow actifs sur 3 (en rouge : d'anciens pods déjà arrêtés)" live style={{ flex: 1 }} i={4} />
    </div>
  </>
)

const HPA = () => (
  <>
    <Head eyebrow="Scénario 1 · Montée en charge" title="Plus de visiteurs, donc plus de pods" />
    <Flow steps={['1 pod', '25 clients pendant 5 min', '2 pods', '3 pods', 'Calme : retour à 1 pod']} color={C('chouiref')} />
    <div className="row split">
      <div className="col" style={{ width: 700 }}>
        <Terminal title="PowerShell, le 18/12" text={hpaTerm} i={3} style={{ flex: 1 }} />
        <Reveal i={5} className="row cards" style={{ gap: 14 }}>
          <div className="card grow"><Stat v="59 745" l="requêtes envoyées" color={C('chouiref')} i={5} /></div>
          <div className="card grow"><Stat v="0 %" l="d'erreurs serveur" color="#4ade80" i={6} /></div>
        </Reveal>
      </div>
      <Shot src="shots/hpa-chart.png" url="Notre mesure précédente, avec 20 clients" caption="Nombre de pods dans le temps : 3 pods atteints en 133 s" style={{ flex: 1 }} fit="contain" i={4} />
    </div>
  </>
)

const SelfHeal = () => (
  <>
    <Head eyebrow="Scénario 2 · Auto-réparation" title="Un pod disparaît, Kubernetes le remplace" />
    <Flow steps={['3 pods actifs', 'On en supprime un', "Kubernetes s'en aperçoit", 'Nouveau pod en 3 s']} color={C('chouiref')} />
    <div className="row split">
      <Terminal title="PowerShell, le 18/12" text={selfHealing} i={3} style={{ width: 800 }} />
      <div className="col grow">
        <Point icon={Repeat} t="On demande 3 pods" d="Kubernetes fait tout pour en garder 3." color={C('chouiref')} i={4} />
        <Point icon={Timer} t="Recréé en 3 secondes" d="Il démarre ensuite tout seul, sans intervention." color={C('chouiref')} i={5} />
        <Point icon={ShieldCheck} t="Le service continue" d="Les deux autres pods répondent aux visiteurs." color={C('chouiref')} i={6} />
      </div>
    </div>
  </>
)

/* ---------------- Wissal : Sonar ---------------- */
const Sonar = () => (
  <>
    <Head eyebrow="SonarQube et JaCoCo" title="Contrôle qualité réussi" lead="SonarQube cherche les défauts. JaCoCo mesure la part du code testée." />
    <div className="row split">
      <Reveal i={3} className="duo" style={{ width: 560 }}>
        {[['88,7 %', 'du code couvert par les tests'], ['0', 'faille de sécurité détectée'], ['0,5 %', 'de code dupliqué'], ['A', 'la meilleure note en sécurité']].map(([v, l], k) => (
          <div key={l} className="card" style={{ display: 'flex', alignItems: 'center' }}><Stat v={v} l={l} color="#22c55e" i={3 + k * 0.5} /></div>
        ))}
      </Reveal>
      <Shot src="shots/sonar-dashboard.png" url="localhost:9000 · projet StockFlow" caption="« Passed » : le projet respecte tous les critères de qualité" style={{ flex: 1 }} i={4} />
    </div>
  </>
)

const SonarScenario = () => (
  <>
    <Head eyebrow="Scénario qualité" title="Un bug ajouté exprès est bien détecté" />
    <Flow steps={['On ajoute un bug', 'SonarQube analyse', 'Le bug est signalé', 'On corrige : « Fixed »']} color={C('wissal')} />
    <div className="row split">
      <Shot src="shots/sonar-tempbug.png" url="SonarQube · Issues" caption="Le bug trouvé : un risque de plantage (NullPointerException)" style={{ flex: 1 }} i={3} />
      <Shot src="shots/jacoco.png" url="Rapport JaCoCo" caption="JaCoCo : 92 % des instructions sont testées" live style={{ flex: 1 }} i={4} />
    </div>
  </>
)

/* ---------------- Anass : Prometheus ---------------- */
const Prom = () => (
  <>
    <Head eyebrow="Prometheus" title="Prometheus surveille et donne l'alerte" lead="Il relève les mesures toutes les 15 secondes et vérifie cinq règles." />
    <div className="row split">
      <div className="col" style={{ width: 640 }}>
        <Line t="StockFlowDown" d="l'application ne répond plus" color="#ef4444" i={3} />
        <Line t="HighErrorRate" d="plus de 5 % d'erreurs" color="#f59e0b" i={3.4} />
        <Line t="HighLatencyP95" d="réponses au-delà de 0,5 s" color="#f59e0b" i={3.8} />
        <Line t="HighRequestRate" d="plus de 100 requêtes/s" color="#f59e0b" i={4.2} />
        <Line t="HighHeapUsage" d="mémoire remplie à plus de 85 %" color="#f59e0b" i={4.6} />
      </div>
      <Shot src="shots/prom-targets.png" url="localhost:9090/targets" caption="« UP » : Prometheus reçoit bien les mesures de StockFlow" live style={{ flex: 1 }} i={4} />
    </div>
  </>
)

const PromQL = () => (
  <>
    <Head eyebrow="Prometheus · Graphiques" title="Le test de charge vu en direct" lead="Les mêmes cinq minutes que le scénario 1, côté mesures." />
    <div className="row split">
      <Shot src="shots/prom-graph-rps.png" url="Requêtes par seconde" caption="Trafic : jusqu'à environ 240 requêtes par seconde" live style={{ flex: 1 }} fit="contain" i={3} />
      <Shot src="shots/prom-graph-p95.png" url="Latence p95" caption="Temps de réponse : 95 % des requêtes sont sous cette courbe" live style={{ flex: 1 }} fit="contain" i={4} />
    </div>
  </>
)

const Panne = () => (
  <>
    <Head eyebrow="Scénario 3 · Panne totale" title="On coupe l'application, l'alerte se déclenche" />
    <Flow steps={['On arrête tous les pods', 'Alerte en attente', 'Alerte déclenchée', 'Service rétabli']} color={C('anass')} />
    <div className="row split">
      <div className="col" style={{ width: 680 }}>
        <Terminal title="PowerShell, le 18/12" text={panneTerm} i={3} />
        <Point icon={Timer} t="Alerte en moins de 2,5 minutes" d="Une minute d'attente évite les fausses alertes." color={C('anass')} i={4} />
        <Point icon={Repeat} t="Une commande pour rétablir" d="Le nouveau pod est prêt en moins d'une minute." color={C('anass')} i={5} />
      </div>
      <Shot src="shots/prom-alerts-panne.png" url="localhost:9090/alerts" caption="« FIRING » en rouge : l'alerte StockFlowDown est active" live style={{ flex: 1 }} fit="contain" i={4} />
    </div>
  </>
)

/* ---------------- Benchraa : Grafana ---------------- */
const Grafana = () => (
  <>
    <Head eyebrow="Grafana" title="Tout l'état du système sur un écran" lead="Grafana transforme les mesures de Prometheus en graphiques." />
    <div className="row split">
      <div className="col" style={{ width: 460 }}>
        <Point icon={Activity} t="L'activité" d="Trafic, erreurs et temps de réponse." color={C('benchraa')} i={3} />
        <Point icon={Cpu} t="Les ressources" d="Processeur, mémoire et base de données." color={C('benchraa')} i={4} />
        <Point icon={GitBranch} t="Tout est dans Git" d="Le tableau de bord s'installe sans un clic." color={C('benchraa')} i={5} />
      </div>
      <Shot src="shots/grafana-dashboard.png" url="localhost:3000 · StockFlow" caption="On y lit le pic de charge, la coupure, puis le retour à la normale" live style={{ flex: 1 }} i={4} />
    </div>
  </>
)

const GrafanaAlert = () => (
  <>
    <Head eyebrow="Grafana · Alertes" title="La panne se voit tout de suite" lead="L'état passe à « HORS LIGNE » en rouge. Quatre règles peuvent alerter." />
    <div className="row split">
      <Shot src="shots/grafana-panne.png" url="localhost:3000 · 15:36" caption="Le tableau de bord pendant le scénario de panne" live style={{ flex: 1 }} i={3} />
      <div className="col" style={{ width: 560 }}>
        <Line t="Application injoignable" d="depuis 2 min" color="#ef4444" i={4} />
        <Line t="Trop d'erreurs serveur" d="depuis 5 min" color={C('benchraa')} i={4.5} />
        <Line t="Réponses trop lentes" d="depuis 5 min" color={C('benchraa')} i={5} />
        <Line t="Mémoire presque pleine" d="depuis 10 min" color={C('benchraa')} i={5.5} />
      </div>
    </div>
  </>
)

/* ---------------- Toute l'équipe ---------------- */
const Bilan = () => (
  <>
    <Head eyebrow="Bilan" title="Ce que nous retenons" />
    <div className="row cards" style={{ marginTop: 32, gap: 16 }}>
      {[['51', 'tickets Jira', '#38bdf8'], ['44', 'PR fusionnées', '#a78bfa'], ['365', 'tests réussis', '#f472b6'], ['88,7 %', 'du code testé', '#22c55e'], ['1 → 3', 'pods sous la charge', '#38bdf8'], ['3 s', 'pour recréer un pod', '#34d399']].map(([v, l, c], k) => (
        <div key={l} className="card grow" style={{ padding: 20 }}><Stat v={v} l={l} color={c} i={2 + k * 0.4} /></div>
      ))}
    </div>
    <div className="row stack" style={{ marginTop: 24 }}>
      <Reveal i={5} className="card grow">
        <h3 style={{ fontSize: 26 }}>Réussites</h3>
        <ul className="clean" style={{ marginTop: 16, gap: 14 }}>
          {['Chaque changement se retrouve du ticket à la PR', "Toute l'infrastructure est écrite dans Git", 'Nos scénarios peuvent être rejoués'].map((x) => <Li key={x} color="#22c55e">{x}</Li>)}
        </ul>
      </Reveal>
      <Reveal i={6} className="card grow">
        <h3 style={{ fontSize: 26 }}>Difficultés</h3>
        <ul className="clean" style={{ marginTop: 16, gap: 14 }}>
          {['Un déploiement lancé trop tôt, corrigé (PR #41)', 'Minikube limité à 2 CPU et 3 Go de mémoire', 'Des ports déjà occupés sur nos machines'].map((x) => <Li key={x} color="#f59e0b" icon={Bug}>{x}</Li>)}
        </ul>
      </Reveal>
      <Reveal i={7} className="card grow">
        <h3 style={{ fontSize: 26 }}>Prochaines étapes</h3>
        <ul className="clean" style={{ marginTop: 16, gap: 14 }}>
          {['Lancer SonarQube dans les pipelines', 'Installer Prometheus dans Kubernetes', 'Recevoir les alertes par e-mail ou Slack'].map((x) => <Li key={x} icon={ArrowRight}>{x}</Li>)}
        </ul>
      </Reveal>
    </div>
  </>
)

const Liens = () => {
  const items = [
    { t: 'Application', u: LINKS.prod, d: 'stockflow.prod.page', I: Globe, c: '#34d399' },
    { t: 'Backlog Jira', u: LINKS.jira, d: 'Projet SAD', I: ClipboardList, c: '#38bdf8' },
    { t: 'Code GitHub', u: LINKS.github, d: 'devopsappproject/StockFlow', I: GitBranch, c: '#a78bfa' },
  ]
  return (
    <div className="fill">
      <Head eyebrow="Conclusion" title="Merci ! Avez-vous des questions ?" lead="Scannez un code pour ouvrir l'application, le backlog ou le code." />
      <div className="row cards wide" style={{ marginTop: 44, gap: 24 }}>
        {items.map((x, k) => (
          <Reveal key={x.t} i={3 + k} className="card grow" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, padding: 30, borderTop: `3px solid ${x.c}` }}>
            <div style={{ background: 'white', padding: 14, borderRadius: 14 }}><QRCodeSVG value={x.u} size={200} /></div>
            <div style={{ textAlign: 'center' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center', fontSize: 26 }}><x.I size={20} color={x.c} />{x.t}</h3>
              <a href={x.u} target="_blank" rel="noreferrer" style={{ fontSize: 18, color: 'var(--muted)' }}>{x.d}</a>
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal i={7} className="row" style={{ marginTop: 'auto', marginBottom: 10, gap: 14, justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' }}>
        {Object.keys(TEAM).map((id) => <span key={id} className="tag" style={{ padding: '6px 14px 6px 6px' }}><Avatar id={id} size={28} />{TEAM[id].name}</span>)}
        <span className="muted" style={{ fontSize: 18 }}>Encadrante : Madame Boukil</span>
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
