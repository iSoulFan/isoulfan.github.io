import { ArrowDownRight } from '@phosphor-icons/react'
import { hero, identity, type TapeSide } from '../data/site'
import { TapeDeck } from './TapeDeck'

export function HeroWalkmanStage({ side, onSideChange }: {
  side: TapeSide
  onSideChange: (side: TapeSide) => void
}) {
  return (
    <section id="top" className="hero min-h-[100dvh]">
      <div className="wrap hero-grid lg:grid-cols-12">
        <div className="hero-editorial lg:col-span-6">
          <span className="woven hero-ribbon" aria-hidden="true" />
          <p className="hero-kicker mono">{hero.kicker}</p>
          <h1>{hero.headline.split('\n').map((line) => <span key={line}>{line}</span>)}</h1>
          <p className="hero-name">{identity.chineseName} · {identity.name} · 成都 / 深圳</p>
          <p className="hero-lead">{hero.subhead}</p>
          <div className="actions">
            <a href="#journey" className={side === 'a' ? 'pill primary' : 'pill'}>
              {hero.cta_a}<ArrowDownRight weight="bold" />
            </a>
            <a href="#side-b" className={side === 'b' ? 'pill primary' : 'pill'}>
              {hero.cta_b}<ArrowDownRight weight="bold" />
            </a>
          </div>
        </div>
        <div className="hero-deck lg:col-span-6">
          <TapeDeck side={side} onSideChange={onSideChange} />
        </div>
      </div>
    </section>
  )
}
