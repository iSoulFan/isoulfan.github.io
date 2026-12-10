import { Medal, MicrophoneStage, Pause, Play, StarFour, Trophy } from '@phosphor-icons/react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { capabilities, manifesto, ui } from '../data/site'
import { useOpticalSpotlight, useSpatialInput } from '../spatial'

const honorIcons = [Trophy, Medal, MicrophoneStage, StarFour]

function CapabilityMarquee() {
  const [paused, setPaused] = useState(false)
  const { reduced } = useSpatialInput()

  return (
    <div className="marquee" data-paused={paused}>
      <p className="marquee-single" lang="en">{manifesto.marquee}</p>
      {!reduced && (
        <>
          <div className="marquee-window" aria-hidden="true">
            <div className="marquee-track" lang="en">
              {[0, 1].map((copy) => (
                <div className="marquee-group" key={copy}>
                  <span>{manifesto.marquee}</span><span>{manifesto.marquee}</span>
                </div>
              ))}
            </div>
          </div>
          <button
            className="marquee-control rounded-full"
            type="button"
            onClick={() => setPaused((current) => !current)}
            aria-label={paused ? ui.marqueePlay : ui.marqueePause}
          >
            {paused ? <Play size={16} weight="fill" aria-hidden="true" /> : <Pause size={16} weight="fill" aria-hidden="true" />}
          </button>
        </>
      )}
    </div>
  )
}

function CapabilityPillar({ pillar }: { pillar: (typeof capabilities.pillars)[number] }) {
  const spotlight = useOpticalSpotlight()

  return (
    <li className="capability-pillar" {...spotlight.events}>
      <motion.span className="optical-spotlight" aria-hidden="true" style={spotlight.style} />
      <p className="capability-code" aria-hidden="true">{pillar.code}</p>
      <h3>{pillar.title}</h3>
      <p className="capability-tagline">{pillar.tagline}</p>
      <p className="capability-description">{pillar.body}</p>
      <p className="capability-proof">{pillar.proof}</p>
    </li>
  )
}

export function CapabilityMatrix() {
  return (
    <section id="craft" className="craft section-space" aria-labelledby="craft-title">
      <CapabilityMarquee />
      <div className="site-shell capability-body">
        <header className="section-heading">
          <h2 id="craft-title">{capabilities.title}</h2>
          <p>{capabilities.lead}</p>
        </header>
        <ol className="capability-grid grid grid-cols-1 lg:grid-cols-3">
          {capabilities.pillars.map((pillar) => <CapabilityPillar pillar={pillar} key={pillar.code} />)}
        </ol>
        <div className="honors">
          <h3>{ui.honors}</h3>
          <ul className="honors-grid">
            {capabilities.honors.map(({ badge, title, detail }, index) => {
              const Icon = honorIcons[index]
              return (
                <li key={badge}>
                  <Icon size={25} weight="duotone" aria-hidden="true" />
                  <p className="honor-badge">{badge}</p>
                  <h4>{title}</h4>
                  <p className="honor-detail">{detail}</p>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
