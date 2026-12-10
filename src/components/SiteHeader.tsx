import { useEffect, useRef, useState } from 'react'
import { List, SpeakerHigh, SpeakerSlash, X } from '@phosphor-icons/react'
import { motion, useScroll } from 'motion/react'
import { identity, navigation, type TapeSide } from '../data/site'
import { useSound } from '../sound'

export function SiteHeader({ side }: { side: TapeSide }) {
  const [open, setOpen] = useState(false)
  const menu = useRef<HTMLButtonElement>(null)
  const { soundEnabled, toggleSound } = useSound()
  const { scrollYProgress } = useScroll()

  useEffect(() => {
    if (!open) return
    const desktop = window.matchMedia('(min-width: 640px)')
    const closeAtDesktop = (event: MediaQueryListEvent) => { if (event.matches) setOpen(false) }
    desktop.addEventListener('change', closeAtDesktop)
    return () => desktop.removeEventListener('change', closeAtDesktop)
  }, [open])

  return (
    <header className="site-header" onKeyDown={(event) => {
      if (event.key === 'Escape' && open) {
        setOpen(false)
        menu.current?.focus()
      }
    }}>
      <div className="wrap header-inner">
        <a className="brand" href="#top" onClick={() => setOpen(false)}>
          <span className="woven emblem" aria-hidden="true" />
          <strong>{identity.name}</strong>
          <small className="mono">EDITION 1991</small>
        </a>
        <nav id="site-navigation" aria-label="主导航" className={open ? 'header-nav is-open' : 'header-nav'}>
          {navigation.map(({ href, label }) => (
            <a key={href} href={href} onClick={() => setOpen(false)}
              data-tape-selected={(side === 'a' && href === '#journey') || (side === 'b' && href === '#side-b')}>
              {label}
            </a>
          ))}
        </nav>
        <div className="header-controls">
          <button className="sound-switch" type="button" aria-pressed={soundEnabled} onClick={toggleSound}>
            {soundEnabled ? <SpeakerHigh weight="fill" /> : <SpeakerSlash />}
            音效
          </button>
          <button className="menu-switch" type="button" ref={menu} aria-label={open ? '关闭导航' : '打开导航'}
            aria-expanded={open} aria-controls="site-navigation" onClick={() => setOpen(!open)}>
            {open ? <X /> : <List />}
          </button>
        </div>
      </div>
      <motion.div className="scroll-rule" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
    </header>
  )
}
