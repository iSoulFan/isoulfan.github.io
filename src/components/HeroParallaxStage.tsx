import { ArrowDownRight, ArrowRight } from '@phosphor-icons/react'
import { motion, useScroll, useSpring, useTransform } from 'motion/react'
import { useRef } from 'react'
import { hero, heroImage, identity } from '../data/site'
import { useSpatialInput } from '../spatial'
import { ExhibitImage } from './ExhibitImage'
import { GyroControl } from './GyroControl'

export function HeroParallaxStage() {
  const heroRef = useRef<HTMLElement>(null)
  const { x, y, reduced } = useSpatialInput()
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const scroll = useSpring(scrollYProgress, { stiffness: 142, damping: 30, mass: 0.55 })
  const rotateX = useTransform(() => y.get() * -5.6 + scroll.get() * 5)
  const rotateY = useTransform(x, [-1, 1], [-7.5, 7.5])
  const rearX = useTransform(x, [-1, 1], [16, -16])
  const rearY = useTransform(() => y.get() * -12 - scroll.get() * 25)
  const photoX = useTransform(x, [-1, 1], [-11, 11])
  const photoY = useTransform(() => y.get() * 8 + scroll.get() * 22)
  const glassX = useTransform(x, [-1, 1], [-52, 52])
  const rayX = useTransform(photoX, (offset) => offset * 1.8)
  const rayY = useTransform(photoY, (offset) => offset * 1.8)
  const frontX = useTransform(x, [-1, 1], [-24, 24])
  const frontY = useTransform(() => y.get() * 19 + scroll.get() * 42)
  const rayOpacity = useTransform(x, [-1, 0, 1], [0.35, 0.62, 0.85])

  return (
    <section ref={heroRef} id="top" className="hero min-h-[100dvh] pt-20 lg:pt-24" aria-labelledby="hero-title">
      <div className="site-shell hero-grid grid grid-cols-12">
        <div className="hero-copy col-span-12 lg:col-span-5">
          <p className="hero-eyebrow">{hero.eyebrow}</p>
          <h1 id="hero-title">
            {hero.headline_cn.split('\n').map((line) => <span key={line}>{line}</span>)}
            <span className="hero-signature">{identity.chineseName} · <span lang="en">{identity.name}</span></span>
          </h1>
          <p className="hero-lead">{hero.subtext}</p>
          <div className="hero-actions">
            <a className="button button-primary rounded-full bg-[#C4F82A] text-[#08090C] whitespace-nowrap" href="#works">
              {hero.primary_cta}<ArrowDownRight size={19} weight="bold" aria-hidden="true" />
            </a>
            <a className="button button-outline rounded-full whitespace-nowrap" href="#origin">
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
                style={{ z: -60, x: reduced ? 0 : rearX, y: reduced ? 0 : rearY }}
              />
              <motion.div className="hero-photo" style={{ z: 0 }}>
                <motion.div className="hero-photo-depth" style={reduced ? undefined : { x: photoX, y: photoY }}>
                  <ExhibitImage {...heroImage} priority />
                  <motion.div className="hero-glass-sheen" style={reduced ? undefined : { x: glassX }} aria-hidden="true" />
                </motion.div>
              </motion.div>
              <motion.div
                className="hero-ray-plane"
                aria-hidden="true"
                style={{ z: 36, x: reduced ? 0 : rayX, y: reduced ? 0 : rayY }}
              >
                <motion.span className="hero-refracted-ray" style={{ opacity: reduced ? 0.54 : rayOpacity }} />
              </motion.div>
              <motion.div
                className="hero-bezel"
                aria-hidden="true"
                style={{ z: 56, x: reduced ? 0 : frontX, y: reduced ? 0 : frontY }}
              >
                <span className="hero-register register-tl" />
                <span className="hero-register register-tr" />
                <span className="hero-register register-bl" />
                <span className="hero-register register-br" />
              </motion.div>
            </motion.div>
          </div>
          <GyroControl />
        </div>
      </div>
    </section>
  )
}
