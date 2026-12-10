import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Copy, GithubLogo, Repeat } from '@phosphor-icons/react'
import { motion, useMotionTemplate, useReducedMotion } from 'motion/react'
import { contact, identity } from '../data/site'
import { useSound } from '../sound'
import { useSurfacePointer } from '../spatial'

export function AluminumCardFooter() {
  const [flipped, setFlipped] = useState(false)
  const [notice, setNotice] = useState('')
  const timeout = useRef<number | undefined>(undefined)
  const reduced = useReducedMotion()
  const pointer = useSurfacePointer(9)
  const sheen = useMotionTemplate`radial-gradient(ellipse at ${pointer.left}% ${pointer.top}%, #fff9, transparent 64%)`
  const { playCardFlip, playDetent } = useSound()
  const { domain, email, github, name, chineseName } = identity

  useEffect(() => () => window.clearTimeout(timeout.current), [])

  async function copyEmail() {
    playDetent()
    let copied = false
    try {
      await navigator.clipboard.writeText(email)
      copied = true
    } catch {
      const entry = document.createElement('textarea')
      entry.value = email
      entry.setAttribute('readonly', '')
      entry.style.position = 'fixed'
      entry.style.opacity = '0'
      document.body.append(entry)
      const focused = document.activeElement
      try {
        entry.select()
        copied = document.execCommand('copy')
      } catch {
        copied = false
      } finally {
        entry.remove()
        if (focused instanceof HTMLElement) focused.focus()
      }
    }
    setNotice(copied ? '邮箱已复制' : '复制失败，请手动复制邮箱')
    window.clearTimeout(timeout.current)
    timeout.current = window.setTimeout(() => setNotice(''), 3200)
  }

  function flip() {
    playCardFlip()
    setFlipped((current) => !current)
  }

  return (
    <footer id="contact" className="contact-section">
      <div className="wrap">
        <div className="contact-grid">
          <div>
            <h2>{contact.title}</h2>
            <p className="contact-lead">{contact.lead}</p>
            <a className="email-address mono" href={`mailto:${email}`}>{email}</a>
            <div className="actions">
              <button type="button" className="pill primary" onClick={copyEmail}><Copy />复制邮箱</button>
              <a className="pill" href={github} target="_blank" rel="noopener noreferrer"><GithubLogo />GitHub<ArrowUpRight /></a>
            </div>
            <p className="copy-notice" role="status">{notice}</p>
          </div>
          <div className="card-display">
            <div className="card-space" {...pointer.events}>
              <motion.div className="card-tilt" style={{ rotateX: pointer.rotateX, rotateY: pointer.rotateY }}>
                <motion.button type="button" className="business-card" data-flipped={flipped}
                  aria-label={flipped ? '查看名片正面' : '查看名片背面'} aria-pressed={flipped} onClick={flip}
                  animate={{ rotateY: reduced ? 0 : flipped ? 180 : 0 }}
                  transition={{ type: 'spring', stiffness: 155, damping: 20 }}>
                  <span className="card-face card-front fluted" aria-hidden={flipped}>
                    <span className="woven card-stripe" aria-hidden="true" />
                    <span className="card-names"><strong>{name}</strong><b>{chineseName}</b></span>
                    <span>{contact.role}</span>
                    <small className="mono">{contact.cities}</small>
                    <motion.span className="metal-sheen" style={{ background: sheen, opacity: pointer.hover }} aria-hidden="true" />
                  </span>
                  <span className="card-face card-back" aria-hidden={!flipped}>
                    <span className="mono card-serial">{contact.card_back_note}</span>
                    <strong>{domain}</strong>
                    <span className="mono">{email}</span>
                    <span className="etched-lines mono">
                      {contact.card_back_lines.slice(0, 2).map((line) => <span key={line}>{line}</span>)}
                    </span>
                  </span>
                </motion.button>
              </motion.div>
            </div>
            <button type="button" className="flip-key" onClick={flip}><Repeat />{flipped ? '翻回正面' : '翻转背面'}</button>
          </div>
        </div>
        <div className="footer-imprint mono"><span>© 2026 {name} · {chineseName}</span><a href="#top">回到封面 <ArrowUpRight /></a></div>
      </div>
    </footer>
  )
}
