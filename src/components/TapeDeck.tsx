import { useState } from 'react'
import { Play, Stop } from '@phosphor-icons/react'
import { hero, type TapeSide } from '../data/site'
import { useSound } from '../sound'

export function TapeDeck({ side = 'a', onSideChange }: {
  side?: TapeSide
  onSideChange?: (side: TapeSide) => void
}) {
  const [playing, setPlaying] = useState(false)
  const { playTransport, playDetent } = useSound()
  const compact = !onSideChange
  const track = hero.deck_tracks[side === 'a' ? 0 : 1]

  function togglePlayback() {
    playTransport(!playing)
    setPlaying(!playing)
  }

  return (
    <div className={`tape-deck ${compact ? 'tape-compact' : ''}`} data-playing={playing}>
      <div className="tape-top mono">
        <span>{compact ? 'PORTABLE CASSETTE PLAYER' : 'FIELD TAPE DECK'}</span>
        <span className="tape-power"><i />{playing ? 'PLAY' : 'STOP'}</span>
      </div>
      <div className="cassette-window">
        <div className="cassette">
          <div className="cassette-label mono">
            <strong>{compact ? 'SIDE B' : track.side}</strong>
            <span>{compact ? 'FAN FAMILY TAPE' : track.title}</span>
          </div>
          <div className="cassette-mechanism" aria-hidden="true">
            <div className="reel"><i /></div><div className="tape-leader" /><div className="reel"><i /></div>
          </div>
          <span className="cassette-inscription mono">{compact ? 'TYPE I · NORMAL POSITION' : track.meta}</span>
        </div>
      </div>
      <div className="deck-controls">
        <div className="transport">
          <button className="deck-key primary-key" type="button" onClick={togglePlayback}
            aria-pressed={playing} aria-label={playing ? '停止磁带' : '播放磁带'}>
            {playing ? <Stop weight="fill" /> : <Play weight="fill" />}
            <span>{playing ? 'STOP' : 'PLAY'}</span>
          </button>
          {onSideChange && hero.deck_tracks.map(({ id, side: label }) => (
            <button key={id} className="deck-key" type="button" aria-pressed={side === id}
              onClick={() => { playDetent(); onSideChange(id === 'a' ? 'a' : 'b') }}>{label}</button>
          ))}
        </div>
        <div className="vu" aria-hidden="true">
          <span className="mono">VU</span>
          <div className="vu-bars">{Array.from({ length: 8 }, (_, i) => <i key={i} />)}</div>
        </div>
      </div>
      {!compact && <p className="deck-note" aria-live="polite">{track.note}</p>}
      <span className="screw screw-nw" aria-hidden="true" />
      <span className="screw screw-ne" aria-hidden="true" />
      <span className="screw screw-sw" aria-hidden="true" />
      <span className="screw screw-se" aria-hidden="true" />
    </div>
  )
}
