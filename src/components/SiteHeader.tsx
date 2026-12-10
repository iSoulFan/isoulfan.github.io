import { ArrowUpRight, List, SpeakerHigh, SpeakerSlash, X } from '@phosphor-icons/react'
import { motion, useScroll, useSpring } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { identity } from '../data/site'
import { useSound } from '../sound'
import { useSpatialInput } from '../spatial'

const links = [
  { href: '#origin', label: '脉络' },
  { href: '#works', label: '作品' },
  { href: '#lab', label: '实验' },
  { href: '#contact', label: '联系' },
]

export function SiteHeader() {
  const { reduced } = useSpatialInput()
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 32 })
  const { soundEnabled, toggleSound } = useSound()
  const Speaker = soundEnabled ? SpeakerHigh : SpeakerSlash
  const [expanded, setExpanded] = useState(false)
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!expanded) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setExpanded(false)
      toggle.current?.focus()
    }
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setExpanded(false)
    }
    const desktop = window.matchMedia('(min-width: 640px)')
    const closeOnDesktop = () => {
      if (desktop.matches) setExpanded(false)
    }
    document.addEventListener('keydown', closeOnEscape)
    document.addEventListener('pointerdown', closeOutside)
    desktop.addEventListener('change', closeOnDesktop)
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      document.removeEventListener('pointerdown', closeOutside)
      desktop.removeEventListener('change', closeOnDesktop)
    }
  }, [expanded])

  return (
    <header ref={header} className="site-header">
      <div className="site-shell header-inner h-16">
        <a href="#top" className="wordmark" onClick={() => setExpanded(false)}>
          <span className="prism-mark" aria-hidden="true" />
          <span lang="en">{identity.name}</span>
        </a>
        <button
          className="menu-toggle rounded-full sm:hidden"
          type="button"
          ref={toggle}
          aria-controls="site-nav"
          aria-expanded={expanded}
          aria-label={expanded ? '关闭菜单' : '打开菜单'}
          onClick={() => setExpanded((open) => !open)}
        >
          {expanded ? <X size={23} aria-hidden="true" /> : <List size={23} aria-hidden="true" />}
        </button>
        <nav className="site-nav" id="site-nav" data-open={expanded} aria-label="主导航">
          {links.map(({ href, label }) => (
            <a href={href} key={href} onClick={() => setExpanded(false)}>
              {label}
              <ArrowUpRight className="nav-arrow" size={17} aria-hidden="true" />
            </a>
          ))}
        </nav>
        <button className="sound-toggle rounded-full" type="button" aria-pressed={soundEnabled} onClick={toggleSound}>
          <Speaker size={18} aria-hidden="true" />
          <span>音效</span>
        </button>
      </div>
      {!reduced && <motion.span className="header-waveguide" aria-hidden="true" style={{ scaleX }} />}
    </header>
  )
}
