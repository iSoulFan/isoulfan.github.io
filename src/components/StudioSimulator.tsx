import { useEffect, useRef, useState } from 'react'
import { Power, SpeakerHifi } from '@phosphor-icons/react'
import { useReducedMotion } from 'motion/react'
import { type Chapter } from '../data/site'
import { useSound } from '../sound'
import { StateKeys, StateReadout } from './ChapterArtifacts'

const positions = [[0.17, 0.23], [0.83, 0.23], [0.17, 0.77], [0.83, 0.77]]
const drops = Array.from({ length: 72 }, (_, index) => ({
  x: ((index * 53) % 97) / 97,
  phase: ((index * 31) % 71) / 71,
  speed: 0.5 + (index % 13) * 0.073,
  length: 7 + index % 19,
}))

function drawRain(ctx: CanvasRenderingContext2D, width: number, height: number, time: number) {
  for (const drop of drops) {
    const y = ((drop.phase + time * drop.speed) % 1) * (height + 28) - 20
    const x = drop.x * width
    ctx.strokeStyle = `rgba(203, 226, 230, ${0.12 + drop.speed * 0.24})`
    ctx.beginPath()
    ctx.moveTo(x + 3, y)
    ctx.lineTo(x, y + drop.length)
    ctx.stroke()
  }
  for (let index = 0; index < 9; index++) {
    const progress = (time * 0.8 + index / 9) % 1
    ctx.strokeStyle = `rgba(205, 224, 215, ${(1 - progress) * 0.45})`
    ctx.beginPath()
    ctx.ellipse(width * (0.08 + ((index * 37) % 83) / 100), height * (0.7 + index * 0.029),
      1 + progress * 29, 1 + progress * 8, 0, 0, Math.PI * 2)
    ctx.stroke()
  }
}

function drawWaves(ctx: CanvasRenderingContext2D, width: number, height: number, time: number, nodes: boolean[]) {
  const reach = Math.hypot(width, height) * 0.82
  ctx.globalCompositeOperation = 'lighter'
  positions.forEach(([x, y], index) => {
    if (!nodes[index]) return
    for (let ring = 0; ring < 6; ring++) {
      const progress = (time * 0.46 + ring / 6 + index * 0.035) % 1
      ctx.strokeStyle = `rgba(248, 174, 105, ${(1 - progress) * 0.44})`
      ctx.lineWidth = 1 + (1 - progress) * 0.8
      ctx.beginPath()
      ctx.arc(x * width, y * height, 4 + progress * reach, 0, Math.PI * 2)
      ctx.stroke()
    }
  })
  ctx.globalCompositeOperation = 'source-over'
}

export function StudioSimulator({ chapter }: { chapter: Chapter }) {
  const [mode, setMode] = useState(0)
  const [power, setPower] = useState(true)
  const [nodes, setNodes] = useState([true, true, false, false])
  const canvas = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()
  const { playDetent } = useSound()
  const activeNodes = nodes.filter(Boolean).length

  useEffect(() => {
    const surface = canvas.current
    const ctx = surface?.getContext('2d')
    if (!surface || !ctx) return
    let frame = 0
    let visible = false
    let width = 0
    let height = 0
    const animates = !reduced && (mode === 0 ? power : nodes.some(Boolean))
    const started = performance.now()

    function draw(timestamp: number) {
      if (!ctx || width === 0 || height === 0) return
      ctx.clearRect(0, 0, width, height)
      const time = reduced ? 0.51 : (timestamp - started) / 1000
      if (mode === 0 && power) drawRain(ctx, width, height, time)
      if (mode === 1) drawWaves(ctx, width, height, time, nodes)
    }

    function tick(timestamp: number) {
      draw(timestamp)
      frame = requestAnimationFrame(tick)
    }

    function sync() {
      cancelAnimationFrame(frame)
      draw(performance.now())
      if (visible && !document.hidden && animates) frame = requestAnimationFrame(tick)
    }

    const size = new ResizeObserver(([entry]) => {
      width = entry.contentRect.width
      height = entry.contentRect.height
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      surface.width = Math.round(width * ratio)
      surface.height = Math.round(height * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      sync()
    })
    const view = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() })
    size.observe(surface)
    view.observe(surface)
    document.addEventListener('visibilitychange', sync)
    sync()
    return () => {
      cancelAnimationFrame(frame)
      size.disconnect()
      view.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [mode, nodes, power, reduced])

  return (
    <figure className="artifact chassis studio-simulator">
      <figcaption className="artifact-caption">{chapter.artifact_title}<span className="mono">3× iF DESIGN</span></figcaption>
      <StateKeys chapter={chapter} selected={mode} onSelect={setMode} />
      <div className={mode === 0 ? 'studio-stage slatted-wall' : 'studio-stage acoustic-grid'}>
        <div className={mode === 0 ? 'screen-glass' : 'acoustic-field'} data-on={power}>
          <canvas ref={canvas} aria-hidden="true" />
          {mode === 1 && positions.map(([x, y], index) => (
            <button key={index} type="button" className="speaker-node" style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
              aria-label={`音箱 ${index + 1}`} aria-pressed={nodes[index]}
              onClick={() => { playDetent(); setNodes((current) => current.map((on, i) => i === index ? !on : on)) }}>
              <SpeakerHifi weight={nodes[index] ? 'fill' : 'regular'} /><span className="mono">0{index + 1}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="studio-controls mono">
        {mode === 0 ? (
          <button className="power-key" type="button" aria-pressed={power} onClick={() => { playDetent(); setPower(!power) }}>
            <Power weight="bold" />{power ? '关闭幕布' : '开启幕布'}
          </button>
        ) : <p aria-live="polite">{activeNodes} / 4 台音箱 · MTK × Dolby</p>}
      </div>
      <StateReadout state={chapter.artifact_states[mode]} />
    </figure>
  )
}
