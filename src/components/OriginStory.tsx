import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react'
import { useRef } from 'react'
import type { PointerEvent } from 'react'
import { origin } from '../data/site'
import { useSpatialInput } from '../spatial'

function Milestone({ milestone, index }: { milestone: (typeof origin.milestones)[number]; index: number }) {
  const ref = useRef<HTMLLIElement>(null)
  const { reduced } = useSpatialInput()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] })
  const distance = 12 + index * 8
  const drift = useTransform(scrollYProgress, [0, 1], [distance, 0])
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const presence = useMotionValue(0)
  const highlightX = useSpring(x, { stiffness: 150, damping: 24 })
  const highlightY = useSpring(y, { stiffness: 150, damping: 24 })
  const opacity = useSpring(presence, { stiffness: 125, damping: 25 })

  function track(event: PointerEvent<HTMLDivElement>) {
    if (reduced || event.pointerType === 'touch') return
    const bounds = event.currentTarget.getBoundingClientRect()
    x.set(event.clientX - bounds.left)
    y.set(event.clientY - bounds.top)
    presence.set(1)
  }

  return (
    <li ref={ref} className="milestone">
      <motion.div
        className="milestone-inner"
        style={reduced ? undefined : { y: drift }}
        onPointerMove={track}
        onPointerLeave={() => presence.set(0)}
      >
        {!reduced && <motion.span className="milestone-light" style={{ x: highlightX, y: highlightY, opacity }} aria-hidden="true" />}
        <p className="milestone-tag">{milestone.tag}</p>
        <h3>{milestone.title}</h3>
        <p className="milestone-description">{milestone.desc}</p>
      </motion.div>
    </li>
  )
}

export function OriginStory() {
  return (
    <section className="site-shell section-space origin" id="origin" aria-labelledby="origin-title">
      <header className="section-heading">
        <h2 id="origin-title">{origin.title}</h2>
        <p>{origin.lead}</p>
      </header>
      <ol className="milestones">
        {origin.milestones.map((milestone, index) => (
          <Milestone milestone={milestone} index={index} key={milestone.tag} />
        ))}
      </ol>
    </section>
  )
}
