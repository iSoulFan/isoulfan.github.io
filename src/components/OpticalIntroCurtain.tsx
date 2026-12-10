import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useSpatialInput } from '../spatial'

const sessionKey = 'isoulfan-intro'
const bladeTransition = { delay: 0.36, duration: 0.48, ease: [0.16, 1, 0.3, 1] } as const

function shouldOpen() {
  if (window.location.hash || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try {
    return !sessionStorage.getItem(sessionKey)
  } catch {
    return true
  }
}

export function OpticalIntroCurtain() {
  const { reduced } = useSpatialInput()
  const [open, setOpen] = useState(shouldOpen)

  useEffect(() => {
    if (!open) return
    try { sessionStorage.setItem(sessionKey, '1') } catch { /* storage is optional */ }
    const dismiss = () => setOpen(false)
    const timer = window.setTimeout(dismiss, 880)
    window.addEventListener('hashchange', dismiss)
    window.addEventListener('pointerdown', dismiss, { passive: true, once: true })
    window.addEventListener('keydown', dismiss, { once: true })
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('hashchange', dismiss)
      window.removeEventListener('pointerdown', dismiss)
      window.removeEventListener('keydown', dismiss)
    }
  }, [open])

  if (!open || reduced) return null
  return (
    <div className="intro-curtain" aria-hidden="true">
      <motion.div className="intro-blade intro-top" animate={{ y: '-100%' }} transition={bladeTransition} />
      <motion.div className="intro-blade intro-bottom" animate={{ y: '100%' }} transition={bladeTransition} />
      <motion.div
        className="intro-waveguide"
        initial={{ scaleX: 0, opacity: 1 }}
        animate={{ scaleX: [0, 1, 1], opacity: [1, 1, 0] }}
        transition={{ duration: 0.53, times: [0, 0.32 / 0.53, 1], ease: 'easeOut' }}
      />
      <motion.div
        className="intro-bloom"
        initial={{ opacity: 0, scaleY: 0.2 }}
        animate={{ opacity: [0, 0.75, 0], scaleY: [0.2, 1, 1.45] }}
        transition={{ delay: 0.27, duration: 0.29 }}
      />
    </div>
  )
}
