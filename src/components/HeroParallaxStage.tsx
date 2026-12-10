import { ArrowDownRight, ArrowRight } from '@phosphor-icons/react'
import { motion, useScroll, useSpring, useTransform } from 'motion/react'
import { useRef } from 'react'
import { hero, heroImage, identity, metrics, opticalCoordinates, ui } from '../data/site'
import { useOpticalSpotlight, useSpatialInput } from '../spatial'
import { ExhibitImage } from './ExhibitImage'
import { GyroControl } from './GyroControl'

function ProofMetric({ metric, index }: { metric: (typeof metrics)[number]; index: number }) {
  const { reduced } = useSpatialInput()
  const spotlight = useOpticalSpotlight()

  return (
    <motion.li
      className="proof-metric"
      initial={reduced ? false : { opacity: 0.62, y: 7 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ delay: reduced ? 0 : index * 0.055, duration: reduced ? 0 : 0.38 }}
      {...spotlight.events}
    >
      <motion.span className="optical-spotlight" aria-hidden="true" style={spotlight.style} />
      <p className="proof-value">{metric.value}</p>
      <p className="proof-label">{metric.label}</p>
      <p className="proof-detail">{metric.detail}</p>
    </motion.li>
  )
}

export function HeroParallaxStage() {
  const heroRef = useRef<HTMLElement>(null)
  const { x, y, reduced } = useSpatialInput()
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const scroll = useSpring(scrollYProgress, { stiffness: 142, damping: 30, mass: 0.55 })
  const rotateX = useTransform(() => y.get() * -6 + scroll.get() * 5)
  const rotateY = useTransform(x, [-1, 1], [-8, 8])
  const rearX = useTransform(x, [-1, 1], [18, -18])
  const rearY = useTransform(() => y.get() * -11 - scroll.get() * 23)
  const photoX = useTransform(x, [-1, 1], [-6, 6])
  const photoY = useTransform(() => y.get() * 5 + scroll.get() * 14)
  const glassX = useTransform(x, [-1, 1], [-63, 63])
  const rayX = useTransform(photoX, (offset) => offset * 1.8)
  const rayY = useTransform(photoY, (offset) => offset * 1.8)
  const frontX = useTransform(x, [-1, 1], [-21, 21])
  const frontY = useTransform(() => y.get() * 16 + scroll.get() * 30)
  const rayOpacity = useTransform(x, [-1, 0, 1], [0.65, 0.84, 1])

  return (
    <section ref={heroRef} id="top" className="hero min-h-[100dvh]" aria-labelledby="hero-title">
      <div className="site-shell hero-grid grid grid-cols-12">
        <div className="hero-copy col-span-12 lg:col-span-5">
          <p className="hero-eyebrow">{hero.eyebrow}</p>
          <h1 id="hero-title">
            {hero.headline_cn.split('\n').map((line) => <span key={line}>{line}</span>)}
          </h1>
          <p className="hero-signature">{identity.signature}</p>
          <p className="hero-lead">{hero.subtext}</p>
          <div className="hero-actions">
            <a className="button button-primary rounded-full whitespace-nowrap" href="#works">
              {hero.primary_cta}<ArrowDownRight size={19} weight="bold" aria-hidden="true" />
            </a>
            <a className="button button-outline rounded-full whitespace-nowrap" href="#career">
              {hero.secondary_cta}<ArrowRight size={17} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="hero-stage-column col-span-12 lg:col-span-7">
          <div className="hero-perspective">
            <motion.div className="hero-assembly" style={reduced ? undefined : { rotateX, rotateY }}>
              <motion.div
                className="hero-aura"
                aria-hidden="true"
                style={{ z: -52, x: reduced ? 0 : rearX, y: reduced ? 0 : rearY }}
              />
              <motion.div className="hero-photo" style={{ z: 0 }}>
                <motion.div className="hero-photo-depth" style={reduced ? undefined : { x: photoX, y: photoY }}>
                  <ExhibitImage {...heroImage} priority />
                  <motion.span className="hero-glass-sheen" style={reduced ? undefined : { x: glassX }} aria-hidden="true" />
                </motion.div>
              </motion.div>
              <motion.div
                className="hero-ray-plane"
                aria-hidden="true"
                style={{ z: 28, x: reduced ? 0 : rayX, y: reduced ? 0 : rayY, opacity: reduced ? 0.7 : rayOpacity }}
              >
                <span className="hero-refracted-ray"><span /></span>
                <span className="hero-ray-focus" />
              </motion.div>
              <motion.div
                className="hero-bezel"
                aria-hidden="true"
                style={{ z: 52, x: reduced ? 0 : frontX, y: reduced ? 0 : frontY }}
              >
                <span className="hero-register register-tl" />
                <span className="hero-register register-tr" />
                <span className="hero-register register-bl" />
                <span className="hero-register register-br" />
                {opticalCoordinates.map((coordinate) => <span key={coordinate} className="hero-coordinate">{coordinate}</span>)}
              </motion.div>
            </motion.div>
          </div>
          <GyroControl />
        </div>
      </div>
      <div className="proof-ledger">
        <ul className="site-shell proof-grid grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6" aria-label={ui.metrics}>
          {metrics.map((metric, index) => <ProofMetric key={metric.label} metric={metric} index={index} />)}
        </ul>
      </div>
    </section>
  )
}
