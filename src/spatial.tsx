import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import { useMotionTemplate, useMotionValue, useSpring, useTransform } from 'motion/react'
import type { MotionValue } from 'motion/react'

type OrientationConstructor = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>
}

type GyroStatus = 'idle' | 'requesting' | 'waiting' | 'enabled' | 'denied' | 'unavailable'

interface SpatialInput {
  x: MotionValue<number>
  y: MotionValue<number>
  reduced: boolean
  gyroAvailable: boolean
  gyroStatus: GyroStatus
  toggleGyro: () => Promise<void>
}

const SpatialContext = createContext<SpatialInput | null>(null)
const spatialSpring = { stiffness: 138, damping: 25, mass: 0.75 }

export function useMediaQuery(query: string) {
  const subscribe = useCallback((onChange: () => void) => {
    const media = window.matchMedia(query)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [query])
  const snapshot = useCallback(() => window.matchMedia(query).matches, [query])
  return useSyncExternalStore(subscribe, snapshot, () => false)
}

const clamp = (value: number) => Math.max(-1, Math.min(1, value))

export function SpatialInputProvider({ children }: { children: ReactNode }) {
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const coarse = useMediaQuery('(pointer: coarse)')
  const fine = useMediaQuery('(pointer: fine) and (hover: hover)')
  const orientationApi = window.DeviceOrientationEvent as OrientationConstructor | undefined
  const gyroAvailable = !reduced && !!orientationApi && coarse && navigator.maxTouchPoints > 0
  const [gyroStatus, setGyroStatus] = useState<GyroStatus>('idle')
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const gyroX = useMotionValue(0)
  const gyroY = useMotionValue(0)
  const mixedX = useTransform(() => clamp(pointerX.get() + gyroX.get()))
  const mixedY = useTransform(() => clamp(pointerY.get() + gyroY.get()))
  const x = useSpring(mixedX, spatialSpring)
  const y = useSpring(mixedY, spatialSpring)
  const listening = gyroAvailable && (gyroStatus === 'waiting' || gyroStatus === 'enabled')

  useEffect(() => {
    if (!fine || reduced) return
    let width = document.documentElement.clientWidth
    let height = window.innerHeight
    const resize = () => {
      width = document.documentElement.clientWidth
      height = window.innerHeight
    }
    const reset = () => {
      pointerX.set(0)
      pointerY.set(0)
    }
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      pointerX.set(clamp(event.clientX / width * 2 - 1))
      pointerY.set(clamp(event.clientY / height * 2 - 1))
    }
    document.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', reset)
    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('blur', reset)

    return () => {
      document.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', reset)
      window.removeEventListener('resize', resize)
      window.removeEventListener('blur', reset)
      reset()
    }
  }, [fine, pointerX, pointerY, reduced])

  useEffect(() => {
    if (!listening) return
    let baseline: { beta: number; gamma: number; angle: number } | undefined
    const verify = window.setInterval(() => {
      if (!baseline) return
      window.clearInterval(verify)
      window.clearTimeout(timeout)
      setGyroStatus('enabled')
    }, 100)
    const timeout = window.setTimeout(() => {
      window.clearInterval(verify)
      setGyroStatus('unavailable')
    }, 1800)
    const orient = (event: DeviceOrientationEvent) => {
      const { beta, gamma } = event
      if (beta === null || gamma === null) return
      const angle = (window.screen.orientation?.angle ?? window.orientation ?? 0) * Math.PI / 180
      if (!baseline || baseline.angle !== angle) {
        baseline = { beta, gamma, angle }
      }
      const pitch = ((beta - baseline.beta + 540) % 360 - 180) / 24
      const roll = ((gamma - baseline.gamma + 270) % 180 - 90) / 24
      gyroX.set(clamp(roll * Math.cos(angle) + pitch * Math.sin(angle)))
      gyroY.set(clamp(pitch * Math.cos(angle) - roll * Math.sin(angle)))
    }
    window.addEventListener('deviceorientation', orient, { passive: true })

    return () => {
      window.clearTimeout(timeout)
      window.clearInterval(verify)
      window.removeEventListener('deviceorientation', orient)
      gyroX.set(0)
      gyroY.set(0)
    }
  }, [gyroX, gyroY, listening])

  const toggleGyro = useCallback(async () => {
    if (gyroStatus === 'enabled') {
      setGyroStatus('idle')
      return
    }
    if (!gyroAvailable || gyroStatus === 'requesting' || gyroStatus === 'waiting') return
    setGyroStatus('requesting')
    try {
      if (orientationApi?.requestPermission && await orientationApi.requestPermission() !== 'granted') {
        setGyroStatus('denied')
        return
      }
      setGyroStatus('waiting')
    } catch {
      setGyroStatus('unavailable')
    }
  }, [gyroAvailable, gyroStatus, orientationApi])

  const value = useMemo(() => ({ x, y, reduced, gyroAvailable, gyroStatus, toggleGyro }), [
    x, y, reduced, gyroAvailable, gyroStatus, toggleGyro,
  ])

  return <SpatialContext.Provider value={value}>{children}</SpatialContext.Provider>
}

export function useSpatialInput() {
  const input = useContext(SpatialContext)
  if (!input) throw new Error('SpatialInputProvider is required')
  return input
}

export function useSurfacePointer() {
  const { reduced } = useSpatialInput()
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const presence = useMotionValue(0)
  const x = useSpring(pointerX, spatialSpring)
  const y = useSpring(pointerY, spatialSpring)
  const hover = useSpring(presence, spatialSpring)

  function track(event: ReactPointerEvent<HTMLElement>) {
    if (reduced || event.pointerType === 'touch') return
    const bounds = event.currentTarget.getBoundingClientRect()
    pointerX.set(clamp((event.clientX - bounds.left) / bounds.width * 2 - 1))
    pointerY.set(clamp((event.clientY - bounds.top) / bounds.height * 2 - 1))
    presence.set(1)
  }

  function reset() {
    pointerX.set(0)
    pointerY.set(0)
    presence.set(0)
  }

  return { reduced, x, y, hover, track, reset }
}

export function useOpticalSpotlight() {
  const { x, y, hover, track, reset } = useSurfacePointer()
  const left = useTransform(x, [-1, 1], [0, 100])
  const top = useTransform(y, [-1, 1], [0, 100])
  const background = useMotionTemplate`radial-gradient(ellipse 270px 175px at ${left}% ${top}%, rgb(196 248 42 / 16%), transparent 100%)`
  return { events: { onPointerMove: track, onPointerLeave: reset }, style: { background, opacity: hover } }
}
