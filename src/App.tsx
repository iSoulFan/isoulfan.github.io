import { SpatialInputProvider } from './spatial'
import { SiteHeader } from './components/SiteHeader'
import { OpticalIntroCurtain } from './components/OpticalIntroCurtain'
import { DialogueInterlude } from './components/DialogueInterlude'
import { SoundProvider } from './sound'
import { OpticalCausticsCanvas } from './components/OpticalCausticsCanvas'
import { HeroParallaxStage } from './components/HeroParallaxStage'
import { CareerTimeline } from './components/CareerTimeline'
import { WorksExhibition } from './components/WorksExhibition'
import { IndependentLab } from './components/IndependentLab'
import { CapabilityMatrix } from './components/CapabilityMatrix'
import { ui } from './data/site'
import { TitaniumCardFooter } from './components/TitaniumCardFooter'

export function App() {
  return (
    <SoundProvider>
      <SpatialInputProvider>
        <a className="skip-link" href="#main">{ui.skipLink}</a>
        <OpticalCausticsCanvas />
        <SiteHeader />
        <OpticalIntroCurtain />
        <div className="site-content">
          <main id="main" tabIndex={-1}>
            <HeroParallaxStage />
            <CareerTimeline />
            <WorksExhibition />
            <CapabilityMatrix />
            <DialogueInterlude />
            <IndependentLab />
          </main>
          <TitaniumCardFooter />
        </div>
      </SpatialInputProvider>
    </SoundProvider>
  )
}
