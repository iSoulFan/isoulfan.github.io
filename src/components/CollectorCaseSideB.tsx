import { useState, type ReactNode } from 'react'
import { Camera, Headphones, Scissors } from '@phosphor-icons/react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { collection } from '../data/site'
import { useSound } from '../sound'
import { TapeDeck } from './TapeDeck'

const [walkman, purrcam, sculpture, soundtrack, aiBank] = collection.objects
const photos = `${import.meta.env.BASE_URL}assets/lab-purrcam-cats`

function ObjectTray({ object, span, children }: {
  object: (typeof collection.objects)[number]
  span: string
  children: ReactNode
}) {
  return (
    <article className={`object-tray ${span}`}>
      <p className="object-index mono">{object.code}<span>{object.tag}</span></p>
      <h3>{object.title}</h3>
      <p className="object-subtitle">{object.subtitle}</p>
      <div className="object-device">{children}</div>
      <p className="object-story">{object.body}</p>
    </article>
  )
}

function PurrCam() {
  const [shot, setShot] = useState(0)
  const { playShutter } = useSound()
  const captures = purrcam.captures ?? []
  const frame = shot ? captures[(shot - 1) % captures.length] : undefined
  return (
    <div className="camera-set">
      <div className="camera-body">
        <div className="camera-metal">
          <span className="camera-viewfinder" aria-hidden="true" />
          <strong>PurrCam</strong>
          <button type="button" className="shutter" onClick={() => { playShutter(); setShot((current) => current + 1) }}>
            <Camera weight="bold" />盲按一张
          </button>
        </div>
        <div className="camera-leather">
          <div className="camera-lens" aria-hidden="true"><i /></div>
          <span className="camera-grip" aria-hidden="true" />
        </div>
        {shot > 0 && <span key={shot} className="shutter-blink" aria-hidden="true" />}
      </div>
      <div className="print-slot" aria-hidden="true" />
      <div className="print-output" aria-live="polite">
        {frame && (
          <figure className="contact-print" key={shot}>
            <picture>
              <source srcSet={`${photos}.webp`} type="image/webp" />
              <img src={`${photos}.jpg`} alt="两只银渐层猫，辣条和皮皮" />
            </picture>
            <figcaption><span className="mono">{frame.frame}</span>{frame.note}</figcaption>
          </figure>
        )}
      </div>
    </div>
  )
}

function SculptureBlock() {
  const [removed, setRemoved] = useState(0)
  const { playDetent } = useSound()
  const reduced = useReducedMotion()
  const layers = sculpture.layers ?? []
  const complete = removed === layers.length - 1

  return (
    <>
      <div className="sculpture-plinth" aria-hidden="true">
        <AnimatePresence initial={false}>
          {layers.map((layer, index) => index >= removed && (
            <motion.div className={`clay-layer clay-${index}`} key={layer}
              initial={reduced ? false : { x: 24, y: -12, opacity: 0 }}
              animate={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { x: 52, y: -30, rotate: 12, opacity: 0 }}
              transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 280, damping: 19 }}>
              <span className="mono">0{index + 1}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <p className="layer-note" aria-live="polite">{layers[removed]}</p>
      <div className="object-actions">
        <button className="small-key" type="button" disabled={complete}
          onClick={() => { playDetent(); setRemoved(removed + 1) }}><Scissors />削掉一层</button>
        <button className="small-key" type="button" disabled={removed === 0}
          onClick={() => { playDetent(); setRemoved(0) }}>复位</button>
      </div>
    </>
  )
}

function Soundtrack() {
  const [selected, setSelected] = useState(0)
  const { playDetent } = useSound()
  const tracks = soundtrack.tracks ?? []
  return (
    <div className="track-unit">
      <div className="track-readout" aria-live="polite">
        <Headphones weight="duotone" />
        <div><small className="mono">{tracks[selected]?.code}</small><p>{tracks[selected]?.name}</p></div>
      </div>
      <div className="track-keys" role="group" aria-label="双城歌单">
        {tracks.map(({ code, name }, index) => (
          <button className="small-key mono" type="button" key={code} aria-label={name}
            aria-pressed={selected === index} onClick={() => { playDetent(); setSelected(index) }}>{code}</button>
        ))}
      </div>
      <p className="track-vibe" aria-live="polite">{tracks[selected]?.vibe}</p>
      <p className="twin-cities">成都 · 锅气 <span /> 深圳 · 海风</p>
    </div>
  )
}

function ModelBank() {
  const [active, setActive] = useState(() => (aiBank.models ?? []).map(() => true))
  const { playDetent } = useSound()
  return (
    <div className="model-bank" role="group" aria-label="AI 协作开关">
      {aiBank.models?.map(({ name, stance }, index) => (
        <div className="model-row" key={name}>
          <button type="button" role="switch" aria-checked={active[index]} aria-label={name} className="rocker-control"
            onClick={() => { playDetent(); setActive((current) => current.map((on, i) => i === index ? !on : on)) }}>
            <span className="rocker" aria-hidden="true" /><strong>{name}</strong>
          </button>
          <p aria-live="polite">{active[index] ? stance : '已关闭'}</p>
        </div>
      ))}
    </div>
  )
}

export function CollectorCaseSideB() {
  return (
    <section id="side-b" className="collection-section">
      <div className="wrap collector-case fluted">
        <i className="case-rivet screw-nw" aria-hidden="true" /><i className="case-rivet screw-ne" aria-hidden="true" />
        <i className="case-rivet screw-sw" aria-hidden="true" /><i className="case-rivet screw-se" aria-hidden="true" />
        <div className="case-lid">
          <div>
            <p className="mono">{collection.kicker}</p>
            <h2>{collection.title}</h2>
            <p>{collection.lead}</p>
          </div>
          <div className="woven retention-strap" aria-hidden="true"><i /></div>
        </div>
        <div className="case-trays lg:grid-cols-12">
          <ObjectTray object={walkman} span="lg:col-span-7"><TapeDeck /></ObjectTray>
          <ObjectTray object={purrcam} span="lg:col-span-5"><PurrCam /></ObjectTray>
          <ObjectTray object={sculpture} span="lg:col-span-4"><SculptureBlock /></ObjectTray>
          <ObjectTray object={soundtrack} span="lg:col-span-4"><Soundtrack /></ObjectTray>
          <ObjectTray object={aiBank} span="lg:col-span-4"><ModelBank /></ObjectTray>
        </div>
      </div>
    </section>
  )
}
