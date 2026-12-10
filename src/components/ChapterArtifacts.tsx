import { useState } from 'react'
import { CameraSlash } from '@phosphor-icons/react'
import { motion } from 'motion/react'
import { type Chapter } from '../data/site'
import { useSound } from '../sound'
import { useSurfacePointer } from '../spatial'

type Props = { chapter: Chapter }

export function StateKeys({ chapter, selected, onSelect }: Props & {
  selected: number
  onSelect: (index: number) => void
}) {
  const { playDetent } = useSound()
  return (
    <div className="state-keys" role="group" aria-label={chapter.artifact_title}>
      {chapter.artifact_states.map(({ tab }, index) => (
        <button type="button" aria-pressed={selected === index} key={tab}
          onClick={() => { if (selected !== index) { playDetent(); onSelect(index) } }}>{tab}</button>
      ))}
    </div>
  )
}

export function StateReadout({ state }: { state: Chapter['artifact_states'][number] }) {
  return (
    <div className="state-readout" aria-live="polite">
      <p className="mono">{state.code}</p>
      <ul>{state.lines.map((line) => <li key={line}>{line}</li>)}</ul>
    </div>
  )
}

export function RepairTicket({ chapter }: Props) {
  const [selected, setSelected] = useState(0)
  const state = chapter.artifact_states[selected]
  return (
    <figure className="artifact repair-mat">
      <figcaption className="artifact-caption">{chapter.artifact_title}</figcaption>
      <div className="repair-slip">
        <div className="slip-head mono"><strong>TICKET #0713</strong><span>SW CHINA</span></div>
        <StateKeys chapter={chapter} selected={selected} onSelect={setSelected} />
        <StateReadout state={state} />
        <div className="slip-end"><span className="slip-barcode" aria-hidden="true" /><span className="ink-stamp">{chapter.stamp}</span></div>
      </div>
    </figure>
  )
}

export function RetailPlan({ chapter }: Props) {
  const [lit, setLit] = useState(false)
  const { playDetent } = useSound()
  const state = chapter.artifact_states[Number(lit)]
  return (
    <figure className="artifact retail-plan" data-lit={lit}>
      <figcaption className="artifact-caption">{chapter.artifact_title}<span className="mono">16 STORES · 0 → 1</span></figcaption>
      <div className="floor-plan" aria-hidden="true">
        <div className="room-outline">
          <div className="plan-wall" /><div className="plan-seat" /><div className="plan-screen" />
          <div className="plan-ray" /><div className="plan-projector" />
          <div className="plan-entrance mono">入口</div>
          <div className="plan-sightline mono"><i /><i /><i />03 SEC</div>
        </div>
      </div>
      <button className="rocker-control" type="button" role="switch" aria-checked={lit} aria-label="点亮投影光束"
        onClick={() => { playDetent(); setLit(!lit) }}><span className="rocker" aria-hidden="true" />{state.tab}</button>
      <StateReadout state={state} />
    </figure>
  )
}

export function StageConsole({ chapter }: Props) {
  const [selected, setSelected] = useState(0)
  const [level, setLevel] = useState(68)
  return (
    <figure className="artifact chassis stage-console">
      <figcaption className="artifact-caption">{chapter.artifact_title}</figcaption>
      <div className="stage-display">
        <div className="spotlight" aria-hidden="true" style={{ opacity: level / 100 }} />
        <div className="cue-card" style={{ opacity: 0.28 + level * 0.0072 }}>
          <span className="mono">{chapter.artifact_states[selected].code}</span>
          <strong>{chapter.artifact_states[selected].tab}</strong>
        </div>
      </div>
      <StateKeys chapter={chapter} selected={selected} onSelect={setSelected} />
      <label className="dimmer mono">
        <span>灯光</span>
        <input type="range" min="0" max="100" value={level} onChange={(event) => setLevel(event.currentTarget.valueAsNumber)} />
        <output>{level}%</output>
      </label>
      <StateReadout state={chapter.artifact_states[selected]} />
    </figure>
  )
}

export function Waveguide({ chapter }: Props) {
  const [lit, setLit] = useState(false)
  const { playDetent } = useSound()
  const pointer = useSurfacePointer(14)
  const state = chapter.artifact_states[Number(lit)]
  return (
    <figure className="artifact waveguide" data-lit={lit}>
      <figcaption className="artifact-caption">{chapter.artifact_title}</figcaption>
      <div className="optical-bench" {...pointer.events}>
        <span className="no-camera mono"><CameraSlash /> NO CAMERA</span>
        <motion.div className="eyewear" style={{ rotateX: pointer.rotateX, rotateY: pointer.rotateY }}>
          <span className="temple temple-left" aria-hidden="true" />
          <span className="temple temple-right" aria-hidden="true" />
          <span className="optical-lens left-lens" aria-hidden="true" />
          <span className="nose-bridge" aria-hidden="true" />
          <div className="optical-lens right-lens">
            {lit && <div className="optic-hud"><small className="mono">MEMOMIND · MICRO-LED</small><p>{chapter.takeaway}</p></div>}
          </div>
        </motion.div>
      </div>
      <button className="rocker-control" type="button" role="switch" aria-checked={lit} aria-label="开启微光态"
        onClick={() => { playDetent(); setLit(!lit) }}><span className="rocker" aria-hidden="true" />{state.tab}</button>
      <StateReadout state={state} />
    </figure>
  )
}
