import { useEffect, useState } from 'react'
import { List, X } from '@phosphor-icons/react'
import { motion, useReducedMotion, useScroll } from 'motion/react'
import { identity } from '../data/site'

const navLinks = [
  { href: '#about', label: '关于' },
  { href: '#journey', label: '2011 → 2026' },
  { href: '#side-b', label: 'B 面' },
  { href: '#contact', label: '联系' },
]

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    const mq = window.matchMedia('(min-width: 640px)')
    const onChange = () => {
      if (mq.matches) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    mq.addEventListener('change', onChange)
    return () => {
      window.removeEventListener('keydown', onKey)
      mq.removeEventListener('change', onChange)
    }
  }, [open])

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a href="#top" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark" aria-hidden="true" />
          <span className="brand-name">{identity.name}</span>
          <span className="brand-cn">{identity.chineseName}</span>
        </a>

        <nav className={`site-nav ${open ? 'is-open' : ''}`} id="site-nav" aria-label="主导航">
          {navLinks.map(({ href, label }) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="site-nav"
          aria-label={open ? '关闭菜单' : '打开菜单'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={20} /> : <List size={20} />}
        </button>
      </div>
      {!reduced && <motion.div className="reading-rule" style={{ scaleX: scrollYProgress }} aria-hidden="true" />}
    </header>
  )
}
