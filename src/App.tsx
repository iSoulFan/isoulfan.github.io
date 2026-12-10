import { SpatialInputProvider } from './spatial'
import { SiteHeader } from './components/SiteHeader'
import { OpticalIntroCurtain } from './components/OpticalIntroCurtain'
import { DialogueInterlude } from './components/DialogueInterlude'
import { SoundProvider } from './sound'
import { OpticalCausticsCanvas } from './components/OpticalCausticsCanvas'
import { HeroParallaxStage } from './components/HeroParallaxStage'
import { OriginStory } from './components/OriginStory'
import { WorksExhibition } from './components/WorksExhibition'
import { IndependentLab } from './components/IndependentLab'
import { ManifestoSection } from './components/ManifestoSection'
import { TitaniumCardFooter } from './components/TitaniumCardFooter'

export function App() {
  return (
    <SoundProvider>
      <SpatialInputProvider>
        <a className="skip-link" href="#main">跳到正文</a>
        <OpticalCausticsCanvas />
        <SiteHeader />
        <OpticalIntroCurtain />
        <div className="site-content">
          <main id="main" tabIndex={-1}>
            <HeroParallaxStage />
            <OriginStory />
            <WorksExhibition />
            <DialogueInterlude />
            <IndependentLab />
            <ManifestoSection />
          </main>
          <TitaniumCardFooter />
        </div>
      </SpatialInputProvider>
    </SoundProvider>
  )
}
