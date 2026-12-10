import { useState } from 'react'
import { MotionConfig } from 'motion/react'
import { SoundProvider } from './sound'
import { type TapeSide } from './data/site'
import { SiteHeader } from './components/SiteHeader'
import { HeroWalkmanStage } from './components/HeroWalkmanStage'
import { EditorialEssay } from './components/EditorialEssay'
import { ChronologicalJourney } from './components/ChronologicalJourney'
import { CollectorCaseSideB } from './components/CollectorCaseSideB'
import { AluminumCardFooter } from './components/AluminumCardFooter'

export function App() {
  const [side, setSide] = useState<TapeSide>('a')

  return (
    <MotionConfig reducedMotion="user">
      <SoundProvider>
        <a className="skip-link" href="#main">跳到正文</a>
        <SiteHeader side={side} />
        <main id="main" tabIndex={-1}>
          <HeroWalkmanStage side={side} onSideChange={setSide} />
          <EditorialEssay />
          <ChronologicalJourney />
          <CollectorCaseSideB />
        </main>
        <AluminumCardFooter />
      </SoundProvider>
    </MotionConfig>
  )
}
