import { useEffect, useRef, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, Check, CopySimple } from '@phosphor-icons/react'
import { motion, useReducedMotion } from 'motion/react'
import { chapters, contact, essay, hero, identity, sideB } from './data/site'
import { SiteHeader } from './components/SiteHeader'

const ease = [0.16, 1, 0.3, 1] as const

export function App() {
  const reduced = useReducedMotion()
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  async function copyEmail() {
    window.clearTimeout(timerRef.current)
    let ok = false
    try {
      await navigator.clipboard.writeText(identity.email)
      ok = true
    } catch {
      const ta = document.createElement('textarea')
      ta.value = identity.email
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.append(ta)
      ta.select()
      try {
        ok = document.execCommand('copy')
      } catch {
        ok = false
      }
      ta.remove()
    }
    if (ok) {
      setCopied(true)
      timerRef.current = window.setTimeout(() => setCopied(false), 2400)
    }
  }

  const reveal = reduced
    ? {}
    : {
        initial: { opacity: 0, y: 14 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.18 },
        transition: { duration: 0.6, ease },
      }

  return (
    <>
      <a className="skip-link" href="#main">跳到正文</a>
      <SiteHeader />

      <main id="main" tabIndex={-1}>
        {/* ACT 1 · COVER */}
        <section id="top" className="cover" aria-labelledby="cover-title">
          <div className="container cover-inner">
            <div className="cover-top">
              <p className="kicker mono">{hero.kicker}</p>
              <p className="cover-meta mono">{identity.serial}</p>
            </div>

            <div className="cover-body">
              <h1 id="cover-title">
                {hero.headline.split('\n').map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </h1>
              <p className="cover-lead">{hero.subhead}</p>
            </div>

            <div className="cover-index">
              <a className="index-link" href="#journey">
                <span className="mono index-code">SIDE A</span>
                <span className="index-title">2011 → 2026 · 十五年硬件现场</span>
                <ArrowDownRight size={18} className="index-arrow" aria-hidden="true" />
              </a>
              <a className="index-link" href="#side-b">
                <span className="mono index-code">SIDE B</span>
                <span className="index-title">造物之外的五件事</span>
                <ArrowDownRight size={18} className="index-arrow" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        {/* ACT 2 · ABOUT ESSAY */}
        <section id="about" className="section about-section" aria-labelledby="about-title">
          <motion.div className="container about-grid" {...reveal}>
            <div className="about-head">
              <h2 id="about-title" className="section-tag mono">PROFILE / {essay.title}</h2>
              <p className="about-pull">
                他做硬件的方式，
                <br />
                其实还是在做雕塑：
                <br />
                一刀一刀往下减。
              </p>
            </div>

            <div className="about-content">
              <div className="about-prose">
                {essay.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>

              <dl className="ledger">
                {essay.margin_notes.map(({ key, value }) => (
                  <div key={key} className="ledger-row">
                    <dt>{key}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </motion.div>
        </section>

        {/* ACT 3 · CHRONOLOGICAL 2011 -> 2026 FIVE CHAPTERS */}
        <section id="journey" className="section journey-section" aria-labelledby="journey-title">
          <div className="container">
            <header className="section-header">
              <div>
                <p className="section-tag mono">SIDE A / CHRONICLE</p>
                <h2 id="journey-title">十五年硬件现场</h2>
              </div>
              <p className="section-span mono">2011 → 2026</p>
            </header>

            <ol className="chapter-list">
              {chapters.map((ch) => (
                <motion.li
                  key={ch.index}
                  id={`chapter-${ch.index}`}
                  className="chapter-row"
                  {...reveal}
                >
                  <div className="chapter-aside">
                    <span className="chapter-num">{ch.index}</span>
                    <div className="chapter-meta">
                      <time className="mono chapter-years">{ch.years}</time>
                      <p className="chapter-place">{ch.place}</p>
                    </div>
                  </div>

                  <div className="chapter-main">
                    <p className="chapter-act">{ch.act}</p>
                    <h3>{ch.title}</h3>
                    <p className="chapter-story">{ch.story}</p>
                    <blockquote className="chapter-quote">「{ch.takeaway}」</blockquote>
                    <p className="chapter-footnote mono">{ch.stamp}</p>
                  </div>
                </motion.li>
              ))}
            </ol>
          </div>
        </section>

        {/* ACT 4 · SIDE B · FIVE REAL LIFE SLICES */}
        <section id="side-b" className="section sideb-section" aria-labelledby="sideb-title">
          <div className="container">
            <header className="section-header">
              <div>
                <p className="section-tag mono">SIDE B / OUTSIDE WORK</p>
                <h2 id="sideb-title">造物之外的五件事</h2>
              </div>
              <p className="section-lead">{sideB.lead}</p>
            </header>

            <ol className="object-list">
              {sideB.objects.map((obj, idx) => (
                <motion.li
                  key={obj.id}
                  className="object-row"
                  {...reveal}
                >
                  <div className="object-aside">
                    <span className="object-num">0{idx + 1}</span>
                    <span className="object-tag">{obj.tag}</span>
                  </div>

                  <div className="object-main">
                    <div className="object-text">
                      <h3>{obj.title}</h3>
                      <p className="object-sub">{obj.subtitle}</p>
                      <p className="object-body">{obj.body}</p>

                      {obj.tracks && (
                        <ul className="note-strip">
                          {obj.tracks.map((t) => (
                            <li key={t.code}>
                              <span className="mono">{t.code}</span>
                              <span>{t.name}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {obj.models && (
                        <ul className="note-strip">
                          {obj.models.map((m) => (
                            <li key={m.name}>
                              <span className="mono">{m.name}</span>
                              <span>{m.stance}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </motion.li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      {/* ACT 5 · QUIET COLOPHON & CONTACT */}
      <footer id="contact" className="contact-section" aria-labelledby="contact-title">
        <div className="container">
          <div className="contact-grid">
            <div className="contact-copy">
              <p className="section-tag mono">COLOPHON / CONTACT</p>
              <h2 id="contact-title">写封信聊聊</h2>
              <p className="contact-lead">{contact.lead}</p>
            </div>

            <div className="contact-card">
              <div className="contact-card-head">
                <div>
                  <p className="card-name">{identity.name}</p>
                  <p className="card-cn">{identity.chineseName} · {contact.role}</p>
                </div>
                <span className="card-cities mono">{contact.cities}</span>
              </div>

              <div className="contact-links">
                <div className="email-row">
                  <a className="email-link mono" href={`mailto:${identity.email}`}>
                    {identity.email}
                  </a>
                  <button type="button" className="copy-btn mono" onClick={copyEmail}>
                    {copied ? <Check size={14} weight="bold" aria-hidden="true" /> : <CopySimple size={14} aria-hidden="true" />}
                    <span>{copied ? '已复制' : '复制'}</span>
                  </button>
                </div>
                <a
                  className="ext-link mono"
                  href={identity.github}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>github.com/iSoulFan</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <div className="colophon mono">
            <span>© 2026 {identity.chineseName} · {identity.name}</span>
            <span>{identity.domain}</span>
            <a href="#top">回到顶部 ↑</a>
          </div>
        </div>
      </footer>
    </>
  )
}
