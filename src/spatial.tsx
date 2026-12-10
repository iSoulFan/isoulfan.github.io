import type { PointerEvent } from 'react'
import { useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'

const spring = { stiffness: 138, damping: 25, mass: 0.75 }
const clamp = (value: number) => Math.max(-1, Math.min(1, value))

export function useSurfacePointer(strength = 8) {
  const reduced = useReducedMotion()
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const presence = useMotionValue(0)
  const x = useSpring(pointerX, spring)
  const y = useSpring(pointerY, spring)
  const hover = useSpring(presence, spring)

  function track(event: PointerEvent<HTMLElement>) {
    if (reduced) return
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

  return {
    left: useTransform(x, [-1, 1], [8, 92]),
    top: useTransform(y, [-1, 1], [8, 92]),
    rotateX: useTransform(y, [-1, 1], [strength, -strength]),
    rotateY: useTransform(x, [-1, 1], [-strength, strength]),
    hover,
    events: {
      onPointerDown: track,
      onPointerMove: track,
      onPointerLeave: reset,
      onPointerCancel: reset,
      onPointerUp: (event: PointerEvent<HTMLElement>) => {
        if (event.pointerType === 'touch') reset()
      },
    },
  }
}
