import { useEffect, useRef } from 'react'
import { useScroll, useSpring } from 'motion/react'
import { useSpatialInput } from '../spatial'

const vertexSource = /* glsl */ `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`

const fragmentSource = /* glsl */ `
  precision mediump float;
  varying vec2 v_uv;
  uniform float u_time;
  uniform float u_aspect;
  uniform vec2 u_input;
  uniform float u_scroll;

  float streak(float distance, float width) {
    return exp(-abs(distance) / width);
  }

  void main() {
    float time = u_time;
    vec2 p = v_uv - vec2(0.69 - 0.12 * u_scroll, 0.49 + 0.08 * u_scroll);
    p.x *= u_aspect;
    p -= u_input * vec2(0.075, 0.055);
    float axis = p.y + p.x * mix(0.33, -0.26, u_scroll);
    float bend = 0.034 * sin(p.x * 3.8 + time * 0.27) + 0.013 * sin(p.x * 7.1 - time * 0.21);
    float focus = exp(-abs(p.x - mix(0.15, -0.44, u_scroll)) * 0.84);
    float wash = streak(axis + bend + 0.063, 0.107) * focus * 0.088;
    float filament = streak(axis + bend, 0.0032) * focus * 0.045;
    float echo = streak(axis * 0.92 - p.x * 0.084 + bend * 0.7 + 0.028, 0.0073) * focus * 0.036;
    float caustic = streak(axis + 0.17 - 0.087 * cos(p.x * 2.7 + time * 0.33), 0.023)
      * exp(-abs(p.x + 0.29) * 1.4) * 0.035;
    float glintOffset = (p.x - 0.12 - 0.17 * u_input.x) / 0.135;
    float glint = streak(axis + bend, 0.0048) * exp(-glintOffset * glintOffset)
      * smoothstep(0.52, 0.76, v_uv.x) * 0.012;
    float mask = smoothstep(0.035, 0.52, v_uv.x);
    vec3 titanium = vec3(0.957, 0.965, 0.980);
    vec3 volt = vec3(0.769, 0.973, 0.165);
    float amount = wash + filament + echo + caustic + glint;
    vec3 color = mix(titanium, volt, (filament + caustic) / max(amount, 0.001));
    gl_FragColor = vec4(color, amount * mask);
  }
`

interface OpticsRenderer {
  draw: (time: number, x: number, y: number, scroll: number) => void
  resize: () => void
  dispose: () => void
}

function compileShader(gl: WebGLRenderingContext, kind: number, source: string) {
  const shader = gl.createShader(kind)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader
  gl.deleteShader(shader)
  return null
}

function createWebGL(canvas: HTMLCanvasElement, gl: WebGLRenderingContext): OpticsRenderer | null {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource)
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource)
  const program = gl.createProgram()
  const buffer = gl.createBuffer()
  const dispose = () => {
    gl.deleteBuffer(buffer)
    gl.deleteProgram(program)
    gl.deleteShader(vertex)
    gl.deleteShader(fragment)
  }

  if (!vertex || !fragment || !program || !buffer) {
    dispose()
    return null
  }
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    dispose()
    return null
  }

  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, 'a_position')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
  const timeUniform = gl.getUniformLocation(program, 'u_time')
  const inputUniform = gl.getUniformLocation(program, 'u_input')
  const scrollUniform = gl.getUniformLocation(program, 'u_scroll')
  const aspectUniform = gl.getUniformLocation(program, 'u_aspect')

  return {
    draw(time, x, y, scroll) {
      gl.uniform1f(timeUniform, time)
      gl.uniform1f(scrollUniform, scroll)
      gl.uniform2f(inputUniform, x, -y)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    resize() {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform1f(aspectUniform, canvas.width / canvas.height)
    },
    dispose,
  }
}

function createCanvas2D(canvas: HTMLCanvasElement): OpticsRenderer | null {
  const context = canvas.getContext('2d')
  if (!context) return null
  return {
    draw(time, x, y, scroll) {
      const { width, height } = canvas
      context.clearRect(0, 0, width, height)
      context.save()
      context.translate(width * (0.76 + x * 0.055 - scroll * 0.12), height * (0.48 + y * 0.07 - scroll * 0.08))
      context.rotate(0.34 - scroll * 0.59 + Math.sin(time * 0.25) * 0.017)
      const size = height * 0.16
      const beam = context.createLinearGradient(0, -size, 0, size)
      beam.addColorStop(0, 'transparent')
      beam.addColorStop(0.42, 'rgba(148,157,170,0.055)')
      beam.addColorStop(0.48, 'rgba(196,248,42,0.08)')
      beam.addColorStop(0.52, 'rgba(148,157,170,0.045)')
      beam.addColorStop(1, 'transparent')
      context.fillStyle = beam
      context.fillRect(-width * 0.56, -size, width, size * 2)
      context.lineWidth = Math.max(1, height * 0.003)
      for (let ribbon = 0; ribbon < 2; ribbon++) {
        const offset = ribbon === 0 ? 0 : height * 0.043
        context.strokeStyle = ribbon === 0 ? 'rgb(196 248 42 / 7%)' : 'rgb(244 246 250 / 5%)'
        context.beginPath()
        context.moveTo(-width * 0.55, offset)
        const bend = Math.sin(time * 0.31) * height * 0.024
        context.bezierCurveTo(-width * 0.24, offset + bend, width * 0.04, offset - bend, width * 0.38, offset)
        context.stroke()
      }
      context.restore()
    },
    resize() {},
    dispose() {},
  }
}

export function OpticalCausticsCanvas() {
  const ref = useRef<HTMLCanvasElement>(null)
  const fallback = useRef<HTMLCanvasElement>(null)
  const { scrollYProgress } = useScroll()
  const scroll = useSpring(scrollYProgress, { stiffness: 114, damping: 28 })
  const { x, y, reduced } = useSpatialInput()

  useEffect(() => {
    const canvas = ref.current
    const backup = fallback.current
    if (!canvas || !backup || reduced) return
    const options: WebGLContextAttributes = {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      powerPreference: 'low-power',
    }
    let gl: WebGLRenderingContext | null = null
    try { gl = canvas.getContext('webgl', options) } catch { /* use the 2D renderer */ }
    let primary = gl ? createWebGL(canvas, gl) : null
    const secondary = createCanvas2D(backup)
    let renderer = primary ?? secondary
    let animation = 0
    let previous = 0
    let time = 0

    const draw = (timestamp: number) => {
      time = (time + (previous ? Math.min(timestamp - previous, 40) / 1000 : 0)) % 720
      previous = timestamp
      renderer?.draw(time, x.get(), y.get(), scroll.get())
      animation = requestAnimationFrame(draw)
    }

    const stop = () => {
      cancelAnimationFrame(animation)
      animation = 0
      previous = 0
    }

    const syncVisibility = () => {
      if (document.hidden || !renderer) stop()
      else if (!animation) animation = requestAnimationFrame(draw)
    }

    function resize() {
      if (!canvas || !backup || !renderer) return
      const surface = primary ? canvas : backup
      canvas.style.visibility = primary ? '' : 'hidden'
      backup.style.visibility = primary ? 'hidden' : ''
      const width = Math.max(1, surface.clientWidth)
      const height = Math.max(1, surface.clientHeight)
      const ratio = Math.min(0.75, Math.sqrt(335_000 / (width * height)))
      const pixelsWide = Math.max(1, Math.round(width * ratio))
      const pixelsHigh = Math.max(1, Math.round(height * ratio))
      if (surface.width !== pixelsWide) surface.width = pixelsWide
      if (surface.height !== pixelsHigh) surface.height = pixelsHigh
      renderer.resize()
      renderer.draw(time, x.get(), y.get(), scroll.get())
    }

    const lose = (event: Event) => {
      event.preventDefault()
      stop()
      primary = null
      renderer = secondary
      resize()
      syncVisibility()
    }

    const restore = () => {
      if (!gl) return
      primary = createWebGL(canvas, gl)
      renderer = primary ?? secondary
      resize()
      syncVisibility()
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    document.addEventListener('visibilitychange', syncVisibility)
    canvas.addEventListener('webglcontextlost', lose)
    canvas.addEventListener('webglcontextrestored', restore)
    resize()
    syncVisibility()

    return () => {
      stop()
      observer.disconnect()
      document.removeEventListener('visibilitychange', syncVisibility)
      canvas.removeEventListener('webglcontextlost', lose)
      canvas.removeEventListener('webglcontextrestored', restore)
      primary?.dispose()
      secondary?.dispose()
    }
  }, [reduced, scroll, x, y])

  return (
    <>
      <canvas ref={ref} className="optical-caustics pointer-events-none" aria-hidden="true" hidden={reduced} />
      <canvas ref={fallback} className="optical-caustics pointer-events-none" aria-hidden="true" hidden={reduced} />
    </>
  )
}
