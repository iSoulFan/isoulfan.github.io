import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { createElement, type ReactNode } from 'react'

type Sound = 'shutter' | 'detent' | 'flip' | 'latch' | 'tape'
type AudioWindow = Window & { webkitAudioContext?: typeof AudioContext }

function noise(context: AudioContext, start: number, duration: number, level: number, frequency: number, endFrequency = frequency) {
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1

  const source = context.createBufferSource()
  source.buffer = buffer
  const filter = context.createBiquadFilter()
  filter.type = 'bandpass'
  filter.Q.value = 0.85
  filter.frequency.setValueAtTime(frequency, start)
  filter.frequency.exponentialRampToValueAtTime(endFrequency, start + duration)
  const gain = context.createGain()
  gain.gain.setValueAtTime(0.001, start)
  gain.gain.linearRampToValueAtTime(level, start + Math.min(0.004, duration / 4))
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration)
  source.connect(filter).connect(gain).connect(context.destination)
  source.start(start)
  source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect() }
}

function ring(context: AudioContext, start: number, duration: number, level: number, frequency: number, warm = false) {
  const oscillator = context.createOscillator()
  oscillator.type = warm ? 'triangle' : 'sine'
  oscillator.frequency.setValueAtTime(frequency, start)
  oscillator.frequency.exponentialRampToValueAtTime(frequency * (warm ? 0.998 : 0.86), start + duration)
  const gain = context.createGain()
  gain.gain.setValueAtTime(0.001, start)
  gain.gain.linearRampToValueAtTime(level, start + (warm ? 0.12 : 0.001))
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration)
  oscillator.connect(gain).connect(context.destination)
  oscillator.start(start)
  oscillator.stop(start + duration)
  oscillator.onended = () => { oscillator.disconnect(); gain.disconnect() }
}

function synthesize(context: AudioContext, sound: Sound) {
  const at = context.currentTime
  if (sound === 'shutter') {
    noise(context, at, 0.022, 0.14, 2500)
    noise(context, at + 0.021, 0.024, 0.10, 1200)
    ring(context, at + 0.002, 0.027, 0.032, 1800)
  } else if (sound === 'detent') {
    noise(context, at, 0.018, 0.08, 2900)
    ring(context, at, 0.012, 0.02, 1050)
  } else if (sound === 'latch' || sound === 'tape') {
    noise(context, at, 0.031, 0.095, 1450, 660)
    ring(context, at + 0.012, 0.045, 0.035, 410)
    if (sound === 'tape') {
      [130.81, 196, 261.63, 329.63].forEach((frequency, index) => {
        ring(context, at + 0.045 + index * 0.028, 1.3, 0.018, frequency, true)
      })
    }
  } else {
    noise(context, at, 0.073, 0.09, 930, 2500)
    ring(context, at + 0.065, 0.025, 0.035, 760)
  }
}

interface SoundControls {
  soundEnabled: boolean
  toggleSound: () => void
  playShutter: () => void
  playDetent: () => void
  playCardFlip: () => void
  playTransport: (playing: boolean) => void
}

const SoundContext = createContext<SoundControls | null>(null)

export function SoundProvider({ children }: { children: ReactNode }) {
  const [soundEnabled, setEnabled] = useState(false)
  const enabled = useRef(false)
  const context = useRef<AudioContext | null>(null)

  useEffect(() => () => {
    void context.current?.close().catch(() => {})
    context.current = null
  }, [])

  const play = useCallback((sound: Sound) => {
    if (!enabled.current) return
    const Audio = window.AudioContext || (window as AudioWindow).webkitAudioContext
    if (!Audio) return
    try {
      const audio = context.current ??= new Audio()
      if (audio.state === 'running') synthesize(audio, sound)
      else void audio.resume().then(() => {
        if (enabled.current && audio.state === 'running') synthesize(audio, sound)
      }).catch(() => {})
    } catch {
      // Controls remain functional when audio hardware is unavailable.
    }
  }, [])

  const value = useMemo<SoundControls>(() => ({
    soundEnabled,
    toggleSound: () => {
      enabled.current = !enabled.current
      setEnabled(enabled.current)
      if (enabled.current) play('detent')
      else void context.current?.suspend().catch(() => {})
    },
    playShutter: () => play('shutter'),
    playDetent: () => play('detent'),
    playCardFlip: () => play('flip'),
    playTransport: (playing) => play(playing ? 'tape' : 'latch'),
  }), [play, soundEnabled])

  return createElement(SoundContext.Provider, { value }, children)
}

export function useSound() {
  const sound = useContext(SoundContext)
  if (!sound) throw new Error('SoundProvider is required')
  return sound
}
