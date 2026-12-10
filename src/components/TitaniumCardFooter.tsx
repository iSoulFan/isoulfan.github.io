import { ArrowUpRight, Check, CopySimple, GithubLogo, ArrowsClockwise } from '@phosphor-icons/react'
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import { useEffect, useId, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { card, identity, ui } from '../data/site'
import { useSound } from '../sound'
import { useSpatialInput } from '../spatial'

type CopyStatus = 'idle' | 'copied' | 'failed'

function copyUsingSelection(value: string) {
  const active = document.activeElement
  const field = document.createElement('textarea')
  field.className = 'copy-buffer'
  field.value = value
  field.readOnly = true
  document.body.append(field)
  field.select()
  field.setSelectionRange(0, value.length)
  try {
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    field.remove()
    if (active instanceof HTMLElement) active.focus({ preventScroll: true })
  }
}

function TitaniumCard() {
  const { x, y, reduced } = useSpatialInput()
  const { playCardFlip } = useSound()
  const [flipped, setFlipped] = useState(false)
  const id = useId()
  const flipLabel = flipped ? ui.cardFront : ui.cardBack
  const localX = useMotionValue(0)
  const localY = useMotionValue(0)
  const localWeight = useMotionValue(0)
  const combinedX = useTransform(() => localX.get() * localWeight.get() + x.get() * (1 - localWeight.get()))
  const combinedY = useTransform(() => localY.get() * localWeight.get() + y.get() * (1 - localWeight.get()))
  const cardX = useSpring(combinedX, { stiffness: 160, damping: 26, mass: 0.8 })
  const cardY = useSpring(combinedY, { stiffness: 160, damping: 26, mass: 0.8 })
  const rotateX = useTransform(cardY, [-1, 1], [9, -9])
  const rotateY = useTransform(cardX, [-1, 1], [-12, 12])
  const sheenX = useTransform(cardX, [-1, 1], [-180, 180])
  const sheenY = useTransform(cardY, [-1, 1], [-46, 46])

  function follow(event: PointerEvent<HTMLDivElement>) {
    if (reduced || event.pointerType === 'touch') return
    const bounds = event.currentTarget.getBoundingClientRect()
    localX.set((event.clientX - bounds.left) / bounds.width * 2 - 1)
    localY.set((event.clientY - bounds.top) / bounds.height * 2 - 1)
    localWeight.set(1)
  }

  function flip() {
    playCardFlip()
    setFlipped((current) => !current)
  }

  return (
    <div className="card-showcase">
      <div className="titanium-perspective" onPointerMove={follow} onPointerLeave={() => localWeight.set(0)}>
        <motion.div className="titanium-tilt" style={reduced ? undefined : { rotateX, rotateY }}>
          <motion.button
            id={id}
            className="titanium-card rounded-2xl"
            type="button"
            aria-label={flipLabel}
            aria-describedby={`${id}-${flipped ? 'back' : 'front'}`}
            initial={false}
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 175, damping: 22, mass: 1 }}
            onClick={flip}
          >
            <span id={`${id}-front`} className="titanium-face titanium-front rounded-2xl" aria-hidden={flipped}>
              <motion.span className="titanium-sheen" style={reduced ? undefined : { x: sheenX, y: sheenY }} aria-hidden="true" />
              <span className="titanium-content">
                <span className="card-top">
                  <span className="prism-mark" aria-hidden="true" />
                  <span className="card-domain" lang="en">{identity.domain}</span>
                </span>
                <span className="card-identity">
                  <span lang="en">{identity.name}</span>
                  <span>{identity.chineseName}</span>
                </span>
                <span className="card-meta">
                  <span>{card.role_line}</span>
                  <span lang="en">{card.location_line}</span>
                </span>
              </span>
            </span>
            <span id={`${id}-back`} className="titanium-face titanium-back rounded-2xl" aria-hidden={!flipped}>
              <motion.span className="titanium-sheen" style={reduced ? undefined : { x: sheenX, y: sheenY }} aria-hidden="true" />
              <span className="titanium-content" lang="en">
                <span className="card-top">
                  <span className="prism-mark" aria-hidden="true" />
                  <span className="card-domain">{identity.domain}</span>
                </span>
                <span className="card-inscriptions">
                  {card.back_lines.map((line) => <span key={line}>{line}</span>)}
                </span>
                <span className="card-domain">{identity.email}</span>
              </span>
            </span>
          </motion.button>
        </motion.div>
      </div>
      <button className="button button-outline card-flip rounded-full whitespace-nowrap" type="button" aria-controls={id} onClick={flip}>
        <ArrowsClockwise size={16} aria-hidden="true" />{flipLabel}
      </button>
    </div>
  )
}

export function TitaniumCardFooter() {
  const [status, setStatus] = useState<CopyStatus>('idle')
  const timer = useRef<number | undefined>(undefined)
  const email = useRef<HTMLParagraphElement>(null)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copyEmail() {
    window.clearTimeout(timer.current)
    let successful = false
    try {
      await navigator.clipboard.writeText(identity.email)
      successful = true
    } catch {
      successful = copyUsingSelection(identity.email)
    }

    setStatus(successful ? 'copied' : 'failed')
    if (successful) {
      timer.current = window.setTimeout(() => setStatus('idle'), 3000)
    } else if (email.current) {
      const range = document.createRange()
      range.selectNodeContents(email.current)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
    }
  }

  return (
    <footer id="contact" className="contact section-space" aria-labelledby="contact-title">
      <div className="site-shell">
        <div className="contact-grid">
          <div className="contact-copy">
            <header className="section-heading">
              <h2 id="contact-title">{card.title}</h2>
              <p>{card.note}</p>
            </header>
            <p className="contact-address" ref={email} lang="en">{identity.email}</p>
            <div className="contact-actions">
              <button
                className="button button-primary rounded-full bg-[#C4F82A] text-[#08090C] whitespace-nowrap"
                type="button"
                onClick={copyEmail}
              >
                {status === 'copied' ? <Check size={19} weight="bold" aria-hidden="true" /> : <CopySimple size={19} weight="bold" aria-hidden="true" />}
                {status === 'copied' ? ui.emailCopied : ui.copyEmail}
              </button>
              <a
                className="button button-outline rounded-full whitespace-nowrap"
                href={identity.github}
                target="_blank"
                rel="noopener noreferrer"
                lang="en"
              >
                <GithubLogo size={19} aria-hidden="true" />{ui.github}<ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
            <div className="copy-message" role="status">
              {status === 'copied' && <span className="copy-toast">{ui.copySuccess}</span>}
              {status === 'failed' && <span className="copy-toast">{ui.copyFailure}</span>}
            </div>
          </div>
          <TitaniumCard />
        </div>
        <div className="copyright" lang="en">{identity.copyright}</div>
      </div>
    </footer>
  )
}
