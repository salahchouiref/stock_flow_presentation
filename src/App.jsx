import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, LayoutGrid, Maximize } from 'lucide-react'
import { SLIDES } from './slides.jsx'
import { ZoomCtx, Avatar } from './components.jsx'
import { TEAM } from './team.js'

function useScale() {
  const [s, setS] = useState(1)
  useLayoutEffect(() => {
    const f = () => setS(Math.min(window.innerWidth / 1600, window.innerHeight / 900))
    f(); window.addEventListener('resize', f)
    return () => window.removeEventListener('resize', f)
  }, [])
  return s
}

const initial = () => {
  const n = parseInt(window.location.hash.replace('#', ''), 10)
  return Number.isFinite(n) && n >= 1 && n <= SLIDES.length ? n - 1 : 0
}

export default function App() {
  const [idx, setIdx] = useState(initial)
  const [dir, setDir] = useState(1)
  const [zoom, setZoom] = useState(null)
  const [overview, setOverview] = useState(false)
  const scale = useScale()

  const go = useCallback((n) => {
    setIdx((cur) => {
      const next = Math.max(0, Math.min(SLIDES.length - 1, n))
      setDir(next >= cur ? 1 : -1)
      return next
    })
  }, [])

  useEffect(() => { window.history.replaceState(null, '', `#${idx + 1}`) }, [idx])

  useEffect(() => {
    const onKey = (e) => {
      if (zoom) { if (e.key === 'Escape') setZoom(null); return }
      if (e.key === 'o' || e.key === 'O') return setOverview((v) => !v)
      if (e.key === 'Escape') return setOverview(false)
      if (e.key === 'f' || e.key === 'F') {
        if (!document.fullscreenElement) document.documentElement.requestFullscreen?.()
        else document.exitFullscreen?.()
        return
      }
      if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(idx + 1) }
      if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); go(idx - 1) }
      if (e.key === 'Home') go(0)
      if (e.key === 'End') go(SLIDES.length - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [idx, zoom, go])

  const slide = SLIDES[idx]
  const Comp = slide.render
  const speaker = slide.speaker && TEAM[slide.speaker]

  return (
    <ZoomCtx.Provider value={setZoom}>
      <div className="stage">
        <div className="canvas" style={{ transform: `scale(${scale})`, '--accent': speaker?.color || '#38bdf8' }}>
          <div className="grid-bg" />
          <div className="topbar">
            <div className="brand"><span className="logo-dot">S</span>StockFlow · Projet DevOps</div>
            <div>{slide.section}</div>
          </div>

          <AnimatePresence mode="wait" custom={dir}>
            <motion.div
              key={idx}
              className="slide"
              custom={dir}
              initial={{ opacity: 0, x: dir * 60, filter: 'blur(6px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: dir * -60, filter: 'blur(6px)' }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <Comp go={go} />
            </motion.div>
          </AnimatePresence>

          <div className="footer">
            <div>
              {speaker ? (
                <motion.span key={slide.speaker} className="speaker-chip" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                  <Avatar id={slide.speaker} />
                  <span>{speaker.name}</span>
                  <span className="dim">· {speaker.role}</span>
                </motion.span>
              ) : (
                <span className="speaker-chip" style={{ paddingLeft: 14 }}>Toute l'équipe</span>
              )}
            </div>
            <div className="row" style={{ alignItems: 'center', gap: 16 }}>
              <span className="mono">{String(idx + 1).padStart(2, '0')} / {SLIDES.length}</span>
              <div className="nav-btns">
                <button onClick={() => go(idx - 1)} aria-label="Précédente"><ChevronLeft size={18} /></button>
                <button onClick={() => go(idx + 1)} aria-label="Suivante"><ChevronRight size={18} /></button>
                <button onClick={() => setOverview(true)} aria-label="Vue d'ensemble"><LayoutGrid size={16} /></button>
                <button onClick={() => document.documentElement.requestFullscreen?.()} aria-label="Plein écran"><Maximize size={16} /></button>
              </div>
            </div>
          </div>
          <motion.div className="progress" animate={{ width: `${((idx + 1) / SLIDES.length) * 100}%` }} transition={{ duration: 0.5 }} />
        </div>

        <AnimatePresence>
          {zoom && (
            <motion.div className="lightbox" onClick={() => setZoom(null)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div>
                <motion.img src={zoom.src} initial={{ scale: 0.92 }} animate={{ scale: 1 }} />
                {zoom.caption && <div className="cap">{zoom.caption}</div>}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {overview && (
            <motion.div className="overview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <h2>Vue d'ensemble <span className="dim" style={{ fontSize: 14, fontWeight: 400 }}>— <kbd>O</kbd> ou <kbd>Échap</kbd> pour fermer</span></h2>
              <div className="grid">
                {SLIDES.map((s, i) => (
                  <div key={i} className={`item ${i === idx ? 'on' : ''}`} onClick={() => { go(i); setOverview(false) }}
                    style={s.speaker ? { borderLeft: `3px solid ${TEAM[s.speaker].color}` } : undefined}>
                    <span className="n">{String(i + 1).padStart(2, '0')} · {s.section}</span>
                    <span className="t">{s.title}</span>
                    {s.speaker && <span className="dim" style={{ fontSize: 12 }}>{TEAM[s.speaker].name}</span>}
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {idx === 0 && <div className="hint"><kbd>←</kbd> <kbd>→</kbd> naviguer · <kbd>O</kbd> sommaire · <kbd>F</kbd> plein écran · clic sur une capture pour zoomer</div>}
      </div>
    </ZoomCtx.Provider>
  )
}
