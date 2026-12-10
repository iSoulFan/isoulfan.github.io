import { Crosshair, Pulse } from '@phosphor-icons/react'
import { motion, useScroll, useTransform } from 'motion/react'
import { useId, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { type BlueprintPoint, type Work, ui, workImages, works } from '../data/site'
import { useSound } from '../sound'
import { useMediaQuery, useSpatialInput, useSurfacePointer } from '../spatial'
import { ExhibitImage } from './ExhibitImage'

const chapterSpring = { type: 'spring', stiffness: 310, damping: 32 } as const

function BlueprintOverlay({ points, enabled }: { points: BlueprintPoint[]; enabled: boolean }) {
  return (
    <div className="blueprint-overlay" aria-hidden="true">
      {enabled && <span className="blueprint-scanline" />}
      {points.map(({ x, y, label }, index) => (
        <span
          className="blueprint-point"
          style={{ '--point-x': `${x}%`, '--point-y': `${y}%` } as CSSProperties}
          key={label}
        >
          {index + 1}
        </span>
      ))}
    </div>
  )
}

function BlueprintButton({ enabled, controls, toggle }: { enabled: boolean; controls: string; toggle: () => void }) {
  return (
    <button className="blueprint-toggle rounded-full" type="button" aria-pressed={enabled} aria-controls={controls} onClick={toggle}>
      <Crosshair size={18} aria-hidden="true" />{ui.blueprint}
    </button>
  )
}

function WorkFrame({ work, blueprint, interactive, eager }: {
  work: Work; blueprint: boolean; interactive: boolean; eager?: boolean
}) {
  const frame = useRef<HTMLDivElement>(null)
  const surface = useSurfacePointer()
  const { scrollYProgress } = useScroll({ target: frame, offset: ['start end', 'end start'] })
  const drift = useTransform(scrollYProgress, [0, 1], [-6, 6])
  const rotateX = useTransform(surface.y, [-1, 1], [5, -5])
  const rotateY = useTransform(surface.x, [-1, 1], [-7, 7])
  const sheenX = useTransform(surface.x, [-1, 1], [-115, 115])
  const sheenY = useTransform(surface.y, [-1, 1], [-45, 45])
  const tilt = interactive && !surface.reduced

  return (
    <div
      ref={frame}
      className="work-perspective"
      onPointerMove={tilt ? surface.track : undefined}
      onPointerLeave={tilt ? surface.reset : undefined}
    >
      <motion.div className="work-frame" data-blueprint={blueprint} style={tilt ? { rotateX, rotateY } : undefined}>
        <motion.div
          className="work-photo-plane"
          data-drift={!interactive && !surface.reduced && !blueprint}
          style={!interactive && !surface.reduced && !blueprint ? { y: drift } : undefined}
        >
          <ExhibitImage {...workImages[work.id]} eager={eager} />
        </motion.div>
        {tilt && (
          <motion.span className="work-sheen" aria-hidden="true" style={{ x: sheenX, y: sheenY, opacity: surface.hover }} />
        )}
        <BlueprintOverlay points={work.blueprint} enabled={blueprint} />
      </motion.div>
    </div>
  )
}

function BlueprintReadout({ work, id, enabled }: { work: Work; id: string; enabled: boolean }) {
  return (
    <ol className="blueprint-readout" id={id} hidden={!enabled}>
      {work.blueprint.map(({ label, value }) => (
        <li key={label}><strong>{label}</strong><span>{value}</span></li>
      ))}
    </ol>
  )
}

function WorkCopy({ work, titleId }: { work: Work; titleId: string }) {
  return (
    <div className="work-copy">
      <p className="work-category"><span>{work.category}</span><span>{work.tag}</span></p>
      <h3 id={titleId}>{work.title}</h3>
      <p className="work-subtitle">{work.subtitle}</p>
      <p className="work-story">{work.story}</p>
      <p className="work-impact"><Pulse size={18} weight="bold" aria-hidden="true" />{work.impact}</p>
      <ul className="work-specs" aria-label={ui.workSpecs}>
        {work.specs.map((spec) => <li key={spec}>{spec}</li>)}
      </ul>
    </div>
  )
}

function StackedWork({ work }: { work: Work }) {
  const { playDetent } = useSound()
  const [blueprint, setBlueprint] = useState(false)
  const id = useId()

  return (
    <article className="work-stacked" id={`work-${work.id}`} aria-labelledby={`${id}-title`}>
      <WorkFrame work={work} blueprint={blueprint} interactive={false} />
      <div className="work-stacked-controls">
        <p>{work.chapter}</p>
        <BlueprintButton enabled={blueprint} controls={id} toggle={() => { playDetent(); setBlueprint((current) => !current) }} />
      </div>
      <BlueprintReadout work={work} id={id} enabled={blueprint} />
      <WorkCopy work={work} titleId={`${id}-title`} />
    </article>
  )
}

function CommandDeck() {
  const [active, setActive] = useState(0)
  const [blueprint, setBlueprint] = useState(false)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const { reduced } = useSpatialInput()
  const { playDetent } = useSound()
  const id = useId()
  const work = works[active]

  function select(index: number) {
    if (index === active) return
    playDetent()
    setActive(index)
  }

  function handleKeys(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number
    if (event.key === 'ArrowRight') next = (index + 1) % works.length
    else if (event.key === 'ArrowLeft') next = (index + works.length - 1) % works.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = works.length - 1
    else return
    event.preventDefault()
    select(next)
    if (event.currentTarget.getAttribute('role') === 'tab') tabs.current[next]?.focus({ preventScroll: true })
    else {
      const group = event.currentTarget.parentElement
      group?.querySelectorAll('button')[next]?.focus({ preventScroll: true })
    }
  }

  return (
    <div className="work-deck">
      <div className="work-controls">
        <div className="work-chapters" role="tablist" aria-label={ui.workChapters}>
          {works.map(({ id: workId, chapter }, index) => (
            <button
              className="work-chapter rounded-full"
              id={`${id}-tab-${index}`}
              key={workId}
              ref={(button) => { tabs.current[index] = button }}
              type="button"
              role="tab"
              aria-selected={active === index}
              aria-controls={`${id}-stage`}
              tabIndex={active === index ? 0 : -1}
              onClick={() => select(index)}
              onKeyDown={(event) => handleKeys(event, index)}
            >
              {active === index && (
                <motion.span className="work-chapter-highlight rounded-full" layoutId={reduced ? undefined : id} transition={chapterSpring} />
              )}
              {chapter}
            </button>
          ))}
        </div>
        <BlueprintButton enabled={blueprint} controls={`${id}-blueprint`} toggle={() => { playDetent(); setBlueprint((current) => !current) }} />
      </div>
      <div className="work-waveguide" aria-hidden="true">
        <motion.span animate={{ scaleX: (active + 1) / works.length }} initial={false} transition={reduced ? { duration: 0 } : chapterSpring} />
      </div>
      <div className="work-stage" id={`${id}-stage`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`} tabIndex={0}>
        <motion.article
          className="work-panel grid lg:grid-cols-12"
          key={work.id}
          aria-labelledby={`${id}-title`}
          initial={reduced ? false : { opacity: 0.45, y: 7 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0 : 0.23, ease: 'easeOut' }}
        >
          <div className="work-visual lg:col-span-7">
            <WorkFrame work={work} blueprint={blueprint} interactive eager />
            <BlueprintReadout work={work} id={`${id}-blueprint`} enabled={blueprint} />
          </div>
          <div className="lg:col-span-5">
            <WorkCopy work={work} titleId={`${id}-title`} />
          </div>
        </motion.article>
      </div>

      <div className="work-filmstrip" role="group" aria-label={ui.workFilmstrip}>
        {works.map(({ id: workId, chapter }, index) => (
          <button
            className="work-tile"
            key={workId}
            type="button"
            aria-pressed={active === index}
            aria-controls={`${id}-stage`}
            onClick={() => select(index)}
            onKeyDown={(event) => handleKeys(event, index)}
          >
            <ExhibitImage {...workImages[workId]} alt="" />
            <span>{chapter}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

export function WorksExhibition() {
  const desktop = useMediaQuery('(min-width: 1024px)')

  return (
    <section className="section-space works" id="works" aria-labelledby="works-title">
      <div className="site-shell">
        <header className="section-heading"><h2 id="works-title">{ui.worksTitle}</h2></header>
        {desktop ? <CommandDeck /> : (
          <div className="work-stack">
            {works.map((work) => <StackedWork work={work} key={work.id} />)}
          </div>
        )}
        <p className="work-concept-note">{ui.illustrationNote}</p>
      </div>
    </section>
  )
}
