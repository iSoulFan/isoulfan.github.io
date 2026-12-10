import { Quotes } from '@phosphor-icons/react'
import { motion, useScroll, useSpring, useTransform } from 'motion/react'
import { useRef } from 'react'
import { dialogue, ui } from '../data/site'
import { useSpatialInput } from '../spatial'

export function DialogueInterlude() {
  const quote = useRef<HTMLElement>(null)
  const { reduced } = useSpatialInput()
  const { scrollYProgress } = useScroll({ target: quote, offset: ['start 0.96', 'center 0.51'] })
  const reveal = useSpring(scrollYProgress, { stiffness: 125, damping: 29 })
  const color = useTransform(reveal, [0, 1], ['#939CA8', '#F4F6FA'])
  const scaleX = useTransform(reveal, [0, 1], [0.15, 1])

  return (
    <section className="dialogue section-space" aria-label={ui.dialogue}>
      <figure className="site-shell dialogue-body" ref={quote}>
        <Quotes className="dialogue-mark" size={38} weight="fill" aria-hidden="true" />
        <motion.blockquote style={reduced ? undefined : { color }}>
          <p>{dialogue.quote}</p>
        </motion.blockquote>
        <figcaption>
          <motion.span className="dialogue-light" style={reduced ? undefined : { scaleX }} aria-hidden="true" />
          <cite>{dialogue.source}</cite>
          <p>{dialogue.context}</p>
        </figcaption>
      </figure>
    </section>
  )
}
