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

  float random(vec2 cell) {
    vec3 p = fract(vec3(cell.xyx) * 0.1031);
    p += dot(p, p.yzx + 19.19);
    return fract((p.x + p.y) * p.z);
  }

  float bokeh(vec2 p, float grid, float radius, float time) {
    vec2 cell = floor(p * grid);
    vec2 local = fract(p * grid);
    float seed = random(cell);
    vec2 center = 0.22 + vec2(seed, random(cell + 13.4)) * 0.56;
    float size = radius * mix(0.35, 1.0, seed);
    float separation = length(local - center);
    float disc = 1.0 - smoothstep(0.12 * size, size, separation);
    float halo = 1.0 - smoothstep(0.4 * size, 1.65 * size, separation);
    float scintillation = 0.5 + 0.5 * sin(time * 0.75 + seed * 37.0);
    return (disc * 0.79 + halo * 0.21) * scintillation * smoothstep(0.36, 0.87, seed);
  }

  void main() {
    float time = u_time;
    vec2 origin = vec2(0.71 - 0.13 * u_scroll, 0.42 + 0.18 * u_scroll);
    vec2 p = (v_uv - origin) * vec2(u_aspect, 1.0) - u_input * vec2(0.18, 0.115);
    float angle = mix(0.37, -0.45, u_scroll) + 0.09 * u_input.x + 0.044 * sin(time * 0.52);
    vec2 axis = vec2(p.x * cos(angle) - p.y * sin(angle), p.x * sin(angle) + p.y * cos(angle));
    float bend = 0.062 * sin(axis.x * 3.9 + time * 0.46) + 0.016 * sin(axis.x * 8.2 - time * 0.41);
    float aperture = exp(-abs(axis.x - 0.14 * u_input.x) * 0.91);
    float mainRay = axis.y + bend;
    float echoRay = axis.y - 0.105 + axis.x * 0.22 - bend * 0.65;
    float foldedRay = axis.y + 0.15 - 0.115 * cos(axis.x * 3.3 - time * 0.52 + u_scroll * 4.5);
    float beat = 0.86 + 0.14 * sin(time * 1.14 - axis.x * 3.7);
    float laser = streak(mainRay, 0.0048) * 0.22 * beat + streak(mainRay, 0.019) * 0.075;
    float echo = streak(echoRay, 0.0054) * 0.15 + streak(echoRay, 0.024) * 0.047;
    float caustic = streak(foldedRay, 0.0074) * 0.16 + streak(foldedRay, 0.038) * 0.056;
    float spread = max(0.055, 0.09 + axis.x * 0.093);
    float volume = streak(axis.y + bend * 0.58, spread) * 0.036;
    volume += streak(axis.y + axis.x * 0.21 - 0.025, 0.038) * 0.030;
    volume += streak(axis.y - axis.x * 0.4 + 0.034, 0.055) * 0.026;

    vec2 field = v_uv * vec2(u_aspect, 1.0);
    vec2 drift = u_input * 0.083 + vec2(time * -0.014, time * 0.019 + u_scroll * 0.29);
    float dust = bokeh(field + drift, 28.0, 0.060, time) * 0.23;
    float blurred = bokeh(field + drift * 0.57 + vec2(2.9, 4.3), 12.0, 0.18, time) * 0.15;
    float vignette = mix(0.16, 1.0, smoothstep(0.13, 0.78, v_uv.x));
    float mobileMask = mix(1.0 - 0.66 * smoothstep(0.42, 0.77, v_uv.y), 1.0, smoothstep(0.65, 1.12, u_aspect));
    float beam = (laser + echo + caustic + volume) * aperture;
    float alpha = min(beam + dust + blurred, 0.32) * vignette * mobileMask;
    vec3 titanium = vec3(0.957, 0.965, 0.980);
    vec3 volt = vec3(0.769, 0.973, 0.165);
    vec3 color = mix(titanium, volt, clamp((laser + caustic + dust) / max(beam + dust + blurred, 0.01), 0.0, 0.92));
    gl_FragColor = vec4(color, alpha);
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
  const particles = Array.from({ length: 70 }, (_, index) => {
    const fraction = (n: number) => n - Math.floor(n)
    return {
      x: fraction(index * 0.618034 + 0.17),
      y: fraction(index * 0.414214 + 0.43),
      phase: index * 2.39996,
      size: 0.8 + 4 * fraction(index * 0.73205) ** 3,
    }
  })

  return {
    draw(time, x, y, scroll) {
      const { width, height } = canvas
      context.clearRect(0, 0, width, height)
      context.save()
      context.translate(width * (0.71 - scroll * 0.13) + height * x * 0.18, height * (0.58 - scroll * 0.18 + y * 0.115))
      context.rotate(0.37 - scroll * 0.82 + x * 0.09 + Math.sin(time * 0.52) * 0.044)
      const rays = [
        { color: '196, 248, 42', strength: 0.3, bend: 0.071, offset: 0, slope: 0 },
        { color: '244, 246, 250', strength: 0.23, bend: -0.048, offset: 0.1, slope: 0.22 },
        { color: '196, 248, 42', strength: 0.25, bend: 0.11, offset: -0.15, slope: -0.08 },
      ]

      for (const [index, ray] of rays.entries()) {
        const path = new Path2D()
        const extent = Math.hypot(width, height)
        for (let step = 0; step <= 48; step++) {
          const horizontal = extent * (step / 24 - 1)
          const bend = ray.bend * Math.sin(horizontal / height * 3.7 - time * 0.52 + index * 1.4)
          const vertical = height * (ray.offset + bend) + horizontal * ray.slope
          if (step === 0) path.moveTo(horizontal, vertical)
          else path.lineTo(horizontal, vertical)
        }
        const beam = context.createLinearGradient(-extent, 0, extent, 0)
        beam.addColorStop(0, `rgba(${ray.color}, 0)`)
        beam.addColorStop(0.5, `rgba(${ray.color}, ${ray.strength * (0.88 + 0.12 * Math.sin(time + index))})`)
        beam.addColorStop(1, `rgba(${ray.color}, 0)`)
        context.strokeStyle = beam
        for (const [widthRatio, opacity] of [[0.066, 0.1], [0.024, 0.23], [0.006, 1]]) {
          context.globalAlpha = opacity
          context.lineWidth = Math.max(1, height * widthRatio)
          context.stroke(path)
        }
      }
      context.restore()

      for (const particle of particles) {
        const pointX = ((particle.x + time * 0.008 + x * 0.04 + 2) % 1) * width
        const pointY = ((particle.y - time * 0.012 + scroll * 0.28 + y * 0.04 + 2) % 1 + 1) % 1 * height
        const radius = Math.max(0.65, particle.size * height / 500)
        const light = context.createRadialGradient(pointX, pointY, 0, pointX, pointY, radius)
        const opacity = 0.12 + 0.12 * Math.sin(time * 0.75 + particle.phase)
        light.addColorStop(0, `rgba(217, 247, 163, ${opacity})`)
        light.addColorStop(1, 'rgba(217, 247, 163, 0)')
        context.fillStyle = light
        context.fillRect(pointX - radius, pointY - radius, radius * 2, radius * 2)
      }

      context.save()
      context.globalCompositeOperation = 'destination-in'
      const vignette = context.createLinearGradient(0, 0, width, 0)
      vignette.addColorStop(0.13, 'rgba(0, 0, 0, 0.16)')
      vignette.addColorStop(0.78, 'black')
      context.fillStyle = vignette
      context.fillRect(0, 0, width, height)
      if (width / height < 1) {
        const mobileMask = context.createLinearGradient(0, 0, 0, height)
        mobileMask.addColorStop(0.23, 'rgba(0, 0, 0, 0.34)')
        mobileMask.addColorStop(0.58, 'black')
        context.fillStyle = mobileMask
        context.fillRect(0, 0, width, height)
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
      const ratio = Math.min(primary ? 1 : 0.85, Math.sqrt(620_000 / (width * height)))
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
