import { useEffect, useState } from 'react'
import { List, X } from '@phosphor-icons/react'
import { motion, useReducedMotion, useScroll } from 'motion/react'
import { latestIssue, site } from '../data/site'

const navLinks = [
  { href: '#sparks', label: '观点' },
  { href: '#works', label: '作品集锦' },
  { href: '#timeline', label: '履历' },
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
          <svg className="brand-spark" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 1.5C12.7 7.8 16.2 11.3 22.5 12C16.2 12.7 12.7 16.2 12 22.5C11.3 16.2 7.8 12.7 1.5 12C7.8 11.3 11.3 7.8 12 1.5Z"
              fill="currentColor"
            />
          </svg>
          <span className="brand-name">{site.brand}</span>
          <span className="brand-cn">{site.chineseName}</span>
        </a>

        <div className="header-right">
          <nav className={`site-nav ${open ? 'is-open' : ''}`} id="site-nav" aria-label="主导航">
            {navLinks.map(({ href, label }) => (
              <a key={href} href={href} onClick={() => setOpen(false)}>
                {label}
              </a>
            ))}
          </nav>

          <span className="header-issue mono">{latestIssue.label}</span>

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
      </div>
      {!reduced && <motion.div className="reading-rule" style={{ scaleX: scrollYProgress }} aria-hidden="true" />}
    </header>
  )
}
