import { Crosshair } from '@phosphor-icons/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion, useScroll, useTransform } from 'motion/react'
import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, ReactNode, RefObject } from 'react'
import { type BlueprintPoint, type Work, workImages, works } from '../data/site'
import { useSound } from '../sound'
import { useMediaQuery } from '../spatial'
import { ExhibitImage } from './ExhibitImage'

gsap.registerPlugin(ScrollTrigger)

const pinQuery = '(min-width: 1024px) and (prefers-reduced-motion: no-preference)'
const mobileMotionQuery = '(max-width: 1023px) and (prefers-reduced-motion: no-preference)'
const chapterBeat = 1
const openingHold = 0.23
const transitionDuration = 0.44
const chapterTime = (index: number) => openingHold + index * chapterBeat

function BlueprintOverlay({ points, enabled }: { points: BlueprintPoint[]; enabled: boolean }) {
  const [upper, middle, lower] = [...points].sort((a, b) => a.y - b.y)
  const [left, right] = [upper, middle].sort((a, b) => a.x - b.x)

  return (
    <ol className="blueprint-overlay" aria-hidden={!enabled}>
      <li className="blueprint-scanline" aria-hidden="true" />
      {[left, right, lower].map(({ x, y, label, value }, index) => {
        const targetX = index === 0 ? 24 : 76
        const targetY = index === 2 ? 64 : 36
        const style = {
          '--point-x': `${x}%`,
          '--point-y': `${y}%`,
          '--rail-x': `${Math.min(x, targetX)}%`,
          '--rail-width': `${Math.abs(x - targetX)}%`,
          '--tag-x': `${targetX}%`,
          '--rail-y': `${targetY}%`,
          '--stem-y': `${Math.min(y, targetY)}%`,
          '--stem-height': `${Math.abs(y - targetY)}%`,
        } as CSSProperties
        return (
          <li className={`blueprint-marker marker-${index}`} style={style} key={label}>
            <span className="blueprint-stem" aria-hidden="true" />
            <span className="blueprint-rail" aria-hidden="true" />
            <span className="blueprint-point" aria-hidden="true" />
            <span className="blueprint-tag"><strong>{label}</strong><span>{value}</span></span>
          </li>
        )
      })}
    </ol>
  )
}

function BlueprintButton({ enabled, controls, toggle }: { enabled: boolean; controls: string; toggle: () => void }) {
  return (
    <button className="blueprint-toggle rounded-full" type="button" aria-pressed={enabled} aria-controls={controls} onClick={toggle}>
      <Crosshair size={20} aria-hidden="true" />光学透视
    </button>
  )
}

function WorkFrame({ work, blueprint, eager, children }: {
  work: Work; blueprint: boolean; eager?: boolean; children?: (photo: ReactNode) => ReactNode
}) {
  const photo = <ExhibitImage {...workImages[work.id]} eager={eager} />
  return (
    <div className="work-frame rounded-2xl" data-blueprint={blueprint}>
      <div className="work-photo-plane">{children ? children(photo) : photo}</div>
      <BlueprintOverlay points={work.blueprint} enabled={blueprint} />
    </div>
  )
}

function WorkCopy({ work }: { work: Work }) {
  return (
    <div className="work-copy">
      <p className="work-category">{work.category}</p>
      <h3 id={`work-title-${work.id}`}>{work.title}</h3>
      <p className="work-subtitle">{work.subtitle}</p>
      <p className="work-story">{work.story}</p>
      <ul className="work-specs" aria-label="产品规格">
        {work.specs.map((spec) => <li className="rounded-full" key={spec}>{spec}</li>)}
      </ul>
    </div>
  )
}

function MobilePhoto({ target, children }: { target: RefObject<HTMLElement | null>; children: ReactNode }) {
  const { scrollYProgress } = useScroll({ target, offset: ['start end', 'end start'] })
  const drift = useTransform(scrollYProgress, [0, 1], [-7, 7])
  return <motion.div className="work-photo-drift" style={{ y: drift }}>{children}</motion.div>
}

function LinearWork({ work, parallax }: { work: Work; parallax: boolean }) {
  const panel = useRef<HTMLElement>(null)
  const { playDetent } = useSound()
  const [blueprint, setBlueprint] = useState(false)
  const id = useId()
  return (
    <article ref={panel} className="work-linear" id={`work-${work.id}`} aria-labelledby={`work-title-${work.id}`}>
      <div className="work-controls">
        <BlueprintButton enabled={blueprint} controls={id} toggle={() => { playDetent(); setBlueprint(!blueprint) }} />
      </div>
      <div className="work-panel">
        <div id={id} className="work-visual">
          <WorkFrame work={work} blueprint={blueprint}>
            {parallax ? (photo) => <MobilePhoto target={panel}>{photo}</MobilePhoto> : undefined}
          </WorkFrame>
        </div>
        <WorkCopy work={work} />
      </div>
    </article>
  )
}

function PinnedGallery() {
  const section = useRef<HTMLElement>(null)
  const trigger = useRef<ScrollTrigger | null>(null)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const progressBar = useRef<HTMLSpanElement>(null)
  const { playDetent } = useSound()
  const [blueprint, setBlueprint] = useState(false)

  useLayoutEffect(() => {
    const element = section.current
    if (!element) return

    const media = gsap.matchMedia()
    media.add(pinQuery, () => {
      const panels = gsap.utils.toArray<HTMLElement>('.work-panel', element)
      const frames = gsap.utils.toArray<HTMLElement>('.work-visual', element)
      const photos = gsap.utils.toArray<HTMLElement>('.work-photo-plane', element)
      const copies = gsap.utils.toArray<HTMLElement>('.work-copy', element)
      const progress = gsap.quickSetter(progressBar.current, 'scaleX')
      let active = -1

      const timeline = gsap.timeline({
        defaults: { ease: 'sine.inOut' },
        onUpdate() {
          progress(timeline.progress())
          const next = gsap.utils.clamp(0, panels.length - 1,
            Math.round((timeline.time() - openingHold) / chapterBeat))
          if (next === active) return
          active = next
          buttons.current.forEach((button, index) => button?.setAttribute('aria-pressed', String(index === active)))
          panels.forEach((panel, index) => {
            panel.setAttribute('aria-hidden', String(index !== active))
            panel.dataset.active = String(index === active)
          })
        },
      })

      gsap.set(panels.slice(1), { autoAlpha: 0 })
      gsap.set(photos[0], { scale: 1.035 })
      const endTime = chapterTime(panels.length - 1) + 0.33

      panels.forEach((panel, index) => {
        const center = chapterTime(index)
        const entry = center - (chapterBeat + transitionDuration) / 2
        const exit = center + (chapterBeat - transitionDuration) / 2
        const duration = transitionDuration

        if (index > 0) {
          timeline.fromTo(panel, { autoAlpha: 0 }, { autoAlpha: 1, duration, immediateRender: false }, entry)
            .fromTo(frames[index], { x: 36, y: 17 }, { x: 0, y: 0, duration }, entry)
            .fromTo(photos[index], { scale: 1.095 }, { scale: 1.035, duration }, entry)
            .fromTo(copies[index], { x: -25, y: 34 }, { x: 0, y: 0, duration }, entry)
        }

        const holdStart = index === 0 ? 0 : entry + duration
        const holdEnd = index === panels.length - 1 ? endTime : exit
        timeline.to(photos[index], { scale: 1, duration: holdEnd - holdStart, ease: 'none' }, holdStart)
        timeline.to(copies[index], { y: -5, duration: holdEnd - holdStart, ease: 'none' }, holdStart)

        if (index < panels.length - 1) {
          timeline.to(panel, { autoAlpha: 0, duration }, exit)
            .to(frames[index], { x: -28, y: -13, duration }, exit)
            .to(copies[index], { x: 25, y: 24, duration }, exit)
        }
      })

      const pin = ScrollTrigger.create({
        trigger: element,
        animation: timeline,
        start: 'top top',
        end: () => `+=${Math.round(window.innerHeight * 3.1)}`,
        pin: true,
        scrub: 0.75,
        anticipatePin: 1,
      })
      trigger.current = pin
      return () => { trigger.current = null }
    }, section)

    return () => media.revert()
  }, [])

  function jump(index: number) {
    const pin = trigger.current
    const timeline = pin?.animation
    if (!pin || !timeline) return
    const target = chapterTime(index) / timeline.duration()
    window.scrollTo({ top: pin.start + (pin.end - pin.start) * target, behavior: 'instant' })
    pin.update()
    pin.getTween()?.progress(1)
    timeline.progress(target)
  }

  function handleKeys(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number
    if (event.key === 'ArrowRight') next = (index + 1) % works.length
    else if (event.key === 'ArrowLeft') next = (index + works.length - 1) % works.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = works.length - 1
    else return
    event.preventDefault()
    buttons.current[next]?.focus({ preventScroll: true })
    jump(next)
  }

  return (
    <section ref={section} id="works" className="section-space works works-pinned" aria-labelledby="works-title">
      <div className="site-shell">
        <header className="section-heading"><h2 id="works-title">代表作品</h2></header>
        <div className="work-controls work-pinned-controls">
          <div className="work-chapters" role="group" aria-label="切换作品">
            {works.map((work, index) => (
              <button
                type="button"
                key={work.id}
                ref={(button) => { buttons.current[index] = button }}
                aria-pressed={index === 0}
                aria-controls={`work-${work.id}`}
                onClick={() => { playDetent(); jump(index) }}
                onKeyDown={(event) => handleKeys(event, index)}
              >
                {work.chapter}
              </button>
            ))}
          </div>
          <BlueprintButton
            enabled={blueprint}
            controls="work-stage"
            toggle={() => { playDetent(); setBlueprint(!blueprint) }}
          />
        </div>
        <div className="work-waveguide" aria-hidden="true"><span ref={progressBar} /></div>
        <div className="work-stage" id="work-stage">
          {works.map((work, index) => (
            <article
              id={`work-${work.id}`}
              className="work-panel"
              key={work.id}
              data-active={index === 0}
              aria-hidden={index !== 0}
              aria-labelledby={`work-title-${work.id}`}
            >
              <div className="work-visual"><WorkFrame work={work} blueprint={blueprint} eager /></div>
              <WorkCopy work={work} />
            </article>
          ))}
        </div>
        <p className="work-concept-note">视觉光影概念演绎 · 实机外观以官方发布为准</p>
      </div>
    </section>
  )
}

export function WorksExhibition() {
  const pinned = useMediaQuery(pinQuery)
  const parallax = useMediaQuery(mobileMotionQuery)
  if (pinned) return <PinnedGallery />
  return (
    <section className="section-space works works-linear" id="works" aria-labelledby="works-title">
      <div className="site-shell">
        <header className="section-heading"><h2 id="works-title">代表作品</h2></header>
        <div className="work-stage">
          {works.map((work) => <LinearWork work={work} parallax={parallax} key={work.id} />)}
        </div>
        <p className="work-concept-note">视觉光影概念演绎 · 实机外观以官方发布为准</p>
      </div>
    </section>
  )
}
