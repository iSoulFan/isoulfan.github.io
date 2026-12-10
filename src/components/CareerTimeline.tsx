import { ArrowElbowDownRight, GraduationCap } from '@phosphor-icons/react'
import { motion, useScroll, useSpring } from 'motion/react'
import { useRef } from 'react'
import { career, ui } from '../data/site'
import { useOpticalSpotlight, useSpatialInput } from '../spatial'

function CareerEra({ era, current }: { era: (typeof career.eras)[number]; current: boolean }) {
  const spotlight = useOpticalSpotlight()
  const title = `career-${era.id}`

  return (
    <li className="career-era" data-current={current}>
      <article className="career-dossier" aria-labelledby={title} {...spotlight.events}>
        <motion.span className="optical-spotlight" aria-hidden="true" style={spotlight.style} />
        <div className="career-era-meta">
          <span className="career-period">{era.period}</span>
          <p className="career-company">{era.company}</p>
        </div>
        <p className="career-role">{era.role}</p>
        <h3 id={title}>{era.headline}</h3>
        <p className="career-summary">{era.summary}</p>
        <ul className="career-highlights">
          {era.highlights.map((highlight) => (
            <li key={highlight}>
              <ArrowElbowDownRight weight="bold" size={15} aria-hidden="true" />
              <span>{highlight}</span>
            </li>
          ))}
        </ul>
      </article>
    </li>
  )
}

export function CareerTimeline() {
  const track = useRef<HTMLDivElement>(null)
  const { reduced } = useSpatialInput()
  const { scrollYProgress } = useScroll({ target: track, offset: ['start 0.72', 'end 0.76'] })
  const scaleY = useSpring(scrollYProgress, { stiffness: 145, damping: 29, mass: 0.55 })

  return (
    <section className="career section-space" id="career" aria-labelledby="career-title">
      <div className="site-shell career-layout grid lg:grid-cols-12">
        <div className="career-side self-start lg:sticky lg:top-24 lg:col-span-4">
          <header className="section-heading">
            <h2 id="career-title">{career.title}</h2>
            <p>{career.lead}</p>
          </header>
          <blockquote className="career-quote">{career.quote}</blockquote>
          <div className="career-education">
            <h3><GraduationCap size={21} aria-hidden="true" />{ui.education}</h3>
            <ul>
              {career.education.map(({ school, major, note }) => (
                <li key={school}>
                  <p><strong>{school}</strong><span>{major}</span></p>
                  <p>{note}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div ref={track} className="career-track lg:col-span-8">
          <div className="career-rail" aria-hidden="true">
            <motion.span style={{ scaleY: reduced ? 1 : scaleY }} />
          </div>
          <ol className="career-eras">
            {career.eras.map((era, index) => <CareerEra key={era.id} era={era} current={index === 0} />)}
          </ol>
        </div>
      </div>
    </section>
  )
}
