import { Aperture, ArrowCounterClockwise } from '@phosphor-icons/react'
import { motion, useTransform } from 'motion/react'
import { useId, useState } from 'react'
import type { CSSProperties } from 'react'
import { aiCraft, lab, purrcam, purrcamImages, ui } from '../data/site'
import { useSound } from '../sound'
import { useSpatialInput, useSurfacePointer } from '../spatial'
import { ExhibitImage } from './ExhibitImage'

const { captures } = purrcam
const { lenses } = aiCraft
const alignment = [
  { angle: -38, x: -9, y: -8, scale: 0.9 },
  { angle: 84, x: 11, y: 4, scale: 1.06 },
  { angle: 207, x: -5, y: 12, scale: 0.97 },
]
const framing = [
  { position: '50% 24%', zoom: 1 },
  { position: '54% 28%', zoom: 1.05 },
  { position: '46% 26%', zoom: 1.03 },
  { position: '50% 22%', zoom: 1.06 },
]
const controlSpring = { type: 'spring', stiffness: 265, damping: 24, mass: 0.74 } as const

function PurrCam() {
  const [shot, setShot] = useState(0)
  const [captured, setCaptured] = useState(false)
  const { playShutter, playDetent } = useSound()
  const surface = useSurfacePointer()
  const x = useTransform(surface.x, [-1, 1], [9, -9])
  const y = useTransform(surface.y, [-1, 1], [7, -7])
  const rotateX = useTransform(surface.y, [-1, 1], [4, -4])
  const rotateY = useTransform(surface.x, [-1, 1], [-5, 5])
  const scale = useTransform(surface.hover, [0, 1], [1.01, 1.09])
  const index = (Math.max(shot, 1) - 1) % captures.length
  const frame = framing[index]
  const capture = captures[index]

  function takePhoto() {
    playShutter()
    setShot((count) => count + 1)
    setCaptured(true)
  }

  return (
    <article className="lab-cell purrcam-cell rounded-2xl lg:col-span-7">
      <div className="purrcam-photo" onPointerMove={surface.track} onPointerLeave={surface.reset}>
        <motion.div className="purrcam-photo-plane" style={surface.reduced ? undefined : { x, y, rotateX, rotateY, scale }}>
          <div className="purrcam-camera" aria-hidden={captured} data-captured={captured}>
            <ExhibitImage {...purrcamImages.camera} />
          </div>
          <div
            className="purrcam-capture"
            key={shot}
            aria-hidden={!captured}
            data-captured={captured}
            style={{ '--capture-position': frame.position, '--capture-zoom': frame.zoom } as CSSProperties}
          >
            <ExhibitImage {...purrcamImages.cats} />
          </div>
        </motion.div>
        {!surface.reduced && captured && (
          <div key={shot} className="capture-effects" aria-hidden="true">
            <span className="shutter-blink" />
            <span className="focus-scanline" />
          </div>
        )}
      </div>
      <div className="lab-cell-body">
        <h3>{purrcam.title}</h3>
        <p className="lab-tagline">{purrcam.tagline}</p>
        <p className="lab-description">{purrcam.desc}</p>
        <div className="shutter-control">
          <button className="shutter-button rounded-full" type="button" onClick={takePhoto}>
            <span className="shutter-cap" aria-hidden="true"><Aperture size={25} /></span>
            <span>{ui.shutter}</span>
          </button>
          {captured && (
            <button
              className="lab-chip rounded-full"
              type="button"
              onClick={() => { playDetent(); setCaptured(false) }}
            >
              <ArrowCounterClockwise size={15} aria-hidden="true" />{ui.cameraReset}
            </button>
          )}
        </div>
        <div className="capture-note" role="status" aria-atomic="true">
          {captured && <div key={shot}><p className="capture-meta">{capture.meta}</p><p>{capture.note}</p></div>}
        </div>
      </div>
    </article>
  )
}

function LensSelector() {
  const [selected, select] = useState(0)
  const { reduced } = useSpatialInput()
  const { playDetent } = useSound()
  const indicator = useId()
  const lens = lenses[selected]
  const { angle, x, y, scale } = alignment[selected]

  return (
    <article className="lab-cell ai-cell rounded-2xl lg:col-span-5">
      <div className="ai-optic" data-model={selected} aria-hidden="true">
        <div className="ai-optic-housing">
          <div className="ai-optic-ring ai-optic-ring-outer" />
          <div className="ai-optic-ring ai-optic-ring-inner" />
          <div className="ai-optic-ring ai-optic-ring-iris" />
          <motion.div
            className="ai-optic-lens"
            initial={false}
            animate={{ x, y, rotate: angle, scale }}
            transition={reduced ? { duration: 0 } : controlSpring}
          >
            <span />
          </motion.div>
          <span className="ai-optic-sweep" />
          <motion.div
            className="ai-optic-light"
            initial={false}
            animate={{ rotate: angle }}
            transition={reduced ? { duration: 0 } : controlSpring}
          />
        </div>
      </div>
      <div className="lab-cell-body">
        <h3>{aiCraft.title}</h3>
        <p className="lab-tagline">{aiCraft.tagline}</p>
        <p className="lab-description">{aiCraft.desc}</p>
        <div className="lab-selectors" aria-label={ui.modelSelect} role="group">
          {lenses.map(({ name }, index) => (
            <button
              key={name}
              className="lab-chip rounded-full"
              type="button"
              aria-pressed={index === selected}
              onClick={() => { playDetent(); select(index) }}
            >
              {index === selected && <motion.span className="chip-selected rounded-full" layoutId={reduced ? undefined : indicator} transition={controlSpring} />}
              {name}
            </button>
          ))}
        </div>
        <div className="lens-readout" role="status" aria-atomic="true">
          <p className="lens-role">{lens.role}</p>
          <p>{lens.detail}</p>
        </div>
      </div>
    </article>
  )
}

export function IndependentLab() {
  return (
    <section className="site-shell section-space independent-lab" id="lab" aria-labelledby="lab-title">
      <header className="section-heading">
        <h2 id="lab-title">{lab.title}</h2>
        <p>{lab.lead}</p>
      </header>
      <div className="lab-grid grid lg:grid-cols-12">
        <PurrCam />
        <LensSelector />
      </div>
    </section>
  )
}
