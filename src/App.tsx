import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, Check, CopySimple } from '@phosphor-icons/react'
import { motion, useReducedMotion } from 'motion/react'
import { categories, entries, issues, latestIssue, site, type SparkEntry } from './data/site'
import { SiteHeader } from './components/SiteHeader'

const ease = [0.16, 1, 0.3, 1] as const

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.append(ta)
    ta.select()
    let ok = false
    try {
      ok = document.execCommand('copy')
    } catch {
      ok = false
    }
    ta.remove()
    return ok
  }
}

function SparkEmblem() {
  return (
    <svg className="hero-emblem" viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <circle cx="60" cy="60" r="52" stroke="#CFC6B4" strokeWidth="1" strokeDasharray="3 4" />
      <circle cx="60" cy="60" r="37" stroke="#17181B" strokeWidth="1" strokeOpacity="0.2" />
      <line x1="60" y1="10" x2="60" y2="23" stroke="#CF5324" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="60" y1="97" x2="60" y2="110" stroke="#CF5324" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="10" y1="60" x2="23" y2="60" stroke="#CF5324" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="97" y1="60" x2="110" y2="60" stroke="#CF5324" strokeWidth="1.5" strokeLinecap="round" />
      <path
        d="M60 30 C61.8 48 72 58.2 90 60 C72 61.8 61.8 72 60 90 C58.2 72 48 61.8 30 60 C48 58.2 58.2 48 60 30 Z"
        fill="#CF5324"
      />
      <circle cx="60" cy="60" r="5.5" fill="#F5F1E8" />
      <circle cx="94" cy="26" r="2.8" fill="#17181B" fillOpacity="0.72" />
      <circle cx="28" cy="92" r="2.2" fill="#CF5324" fillOpacity="0.55" />
    </svg>
  )
}

export function App() {
  const reduced = useReducedMotion()
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [activeIssue, setActiveIssue] = useState<string>('all')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const timerRef = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  async function handleCopy(id: string, text: string) {
    window.clearTimeout(timerRef.current)
    const ok = await copyText(text)
    if (ok) {
      setCopiedId(id)
      timerRef.current = window.setTimeout(() => setCopiedId(null), 2200)
    }
  }

  const issueEntries = useMemo(
    () => (activeIssue === 'all' ? entries : entries.filter((e) => e.issue === activeIssue)),
    [activeIssue],
  )

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { all: issueEntries.length }
    for (const c of categories) {
      map[c.id] = issueEntries.filter((e) => e.category === c.id).length
    }
    return map
  }, [issueEntries])

  const visibleCategories = useMemo(
    () =>
      categories
        .filter((c) => activeCategory === 'all' || c.id === activeCategory)
        .map((c) => ({
          ...c,
          items: issueEntries.filter((e) => e.category === c.id),
        }))
        .filter((c) => c.items.length > 0),
    [activeCategory, issueEntries],
  )

  const reveal = reduced
    ? {}
    : {
        initial: { opacity: 0, y: 12 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.12 },
        transition: { duration: 0.48, ease },
      }

  function renderStandardCard(item: SparkEntry) {
    const isLead = item.layout === 'lead'
    const isWide = item.layout === 'wide'
    const copied = copiedId === item.id
    return (
      <motion.article
        key={item.id}
        className={`spark-card ${isLead ? 'spark-card--lead' : ''} ${isWide ? 'spark-card--wide' : ''}`}
        {...reveal}
      >
        <div className="card-top">
          <div className="card-meta">
            <span className="spark-num">{item.num}</span>
            <span className="meta-dot" aria-hidden="true" />
            <span className="spark-tag">{item.tag}</span>
          </div>
          <div className="card-actions">
            <time className="spark-date mono">{item.date}</time>
            <button
              type="button"
              className="quote-copy-btn mono"
              aria-label={`复制「${item.title}」`}
              onClick={() => handleCopy(item.id, `「${item.quote}」 ${site.name} (${site.domain})`)}
            >
              {copied ? <Check size={13} weight="bold" aria-hidden="true" /> : <CopySimple size={13} aria-hidden="true" />}
              <span>{copied ? '已复制' : '摘录'}</span>
            </button>
          </div>
        </div>

        <h3 className="spark-headline">{item.title}</h3>

        <blockquote className="quote-box">
          <span className="quote-mark" aria-hidden="true">“</span>
          <p className="quote-text">{item.quote}</p>
        </blockquote>

        <div className="note-row">
          <span className="note-badge mono">NOTE</span>
          <p className="note-text">{item.note}</p>
        </div>
      </motion.article>
    )
  }

  function renderChapterCards(items: SparkEntry[]) {
    const blocks: ReactNode[] = []
    let buffer: SparkEntry[] = []

    const flushBuffer = (keyPrefix: string) => {
      if (buffer.length === 0) return
      blocks.push(
        <div key={keyPrefix} className="pair-grid">
          {buffer.map((entry) => renderStandardCard(entry))}
        </div>,
      )
      buffer = []
    }

    for (const item of items) {
      if (item.layout === 'spotlight') {
        flushBuffer(`pre-${item.id}`)
        const copied = copiedId === item.id
        blocks.push(
          <motion.article key={item.id} className="spotlight-box" {...reveal}>
            <div className="spotlight-glow" aria-hidden="true" />
            <div className="spotlight-inner">
              <div className="sp-top">
                <div className="sp-meta">
                  <span className="sp-num">{item.num}</span>
                  <span className="sp-pill">{item.tag}</span>
                </div>
                <div className="card-actions">
                  <time className="sp-date mono">{item.date}</time>
                  <button
                    type="button"
                    className="quote-copy-btn quote-copy-btn--dark mono"
                    aria-label={`复制「${item.title}」`}
                    onClick={() => handleCopy(item.id, `「${item.quote}」 ${site.name} (${site.domain})`)}
                  >
                    {copied ? <Check size={13} weight="bold" aria-hidden="true" /> : <CopySimple size={13} aria-hidden="true" />}
                    <span>{copied ? '已复制' : '摘录'}</span>
                  </button>
                </div>
              </div>

              <h3 className="sp-headline">{item.title}</h3>
              <p className="sp-quote">{item.quote}</p>
              <p className="sp-note">{item.note}</p>

              {item.bookmarks && item.bookmarks.length > 0 && (
                <>
                  <div className="sp-divider" />
                  <div className="bookmark-grid">
                    {item.bookmarks.map((bm) => (
                      <div key={bm.label} className="bookmark-card">
                        <div className="bm-top">
                          <span className="bm-label">{bm.label}</span>
                          <span className="bm-meta mono">{bm.meta}</span>
                        </div>
                        <p className="bm-text">{bm.text}</p>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </motion.article>,
        )
      } else if (item.layout === 'lead' || item.layout === 'wide') {
        flushBuffer(`pre-${item.id}`)
        blocks.push(renderStandardCard(item))
      } else {
        buffer.push(item)
      }
    }
    flushBuffer('tail')
    return blocks
  }

  return (
    <>
      <a className="skip-link" href="#main">跳到正文</a>
      <SiteHeader />

      <main id="main" tabIndex={-1}>
        {/* MASTHEAD & COVER */}
        <section id="top" className="masthead-section" aria-labelledby="cover-title">
          <div className="container">
            <div className="kicker-bar">
              <div className="kicker-left">
                <span className="kicker-dot" aria-hidden="true" />
                <span className="kicker-en mono">{site.name}</span>
                <span className="kicker-sep" aria-hidden="true">·</span>
                <span>{site.chineseName}</span>
                <span className="kicker-sep" aria-hidden="true">·</span>
                <span>{site.cities}</span>
              </div>
              <span className="kicker-period mono">
                {latestIssue.label} · {latestIssue.period}
              </span>
            </div>

            <div className="hero-row">
              <div className="hero-left">
                <div className="hero-title-line">
                  <h1 id="cover-title" className="hero-title hero-wordmark">
                    {site.headline}
                  </h1>
                  <span className="hero-issue mono">{latestIssue.label}</span>
                </div>
                <p className="hero-sub">{site.intro}</p>
              </div>
              <SparkEmblem />
            </div>

            {/* EDITORIAL FILTER BAR */}
            <div className="filter-bar" role="region" aria-label="按主题筛选灵感">
              <div className="filter-pills" role="tablist" aria-label="主题分类">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === 'all'}
                  className={`filter-pill ${activeCategory === 'all' ? 'is-active' : ''}`}
                  onClick={() => setActiveCategory('all')}
                >
                  <span className="filter-num mono">{String(categoryCounts.all).padStart(2, '0')}</span>
                  <span>全部灵感</span>
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={activeCategory === cat.id}
                    className={`filter-pill ${activeCategory === cat.id ? 'is-active' : ''}`}
                    onClick={() => setActiveCategory(cat.id)}
                  >
                    <span className="filter-num mono">{String(categoryCounts[cat.id] ?? 0).padStart(2, '0')}</span>
                    <span>{cat.shortTitle}</span>
                  </button>
                ))}
              </div>

              {issues.length > 1 ? (
                <div className="issue-tabs mono" aria-label="按期切换">
                  <button
                    type="button"
                    className={`issue-tab ${activeIssue === 'all' ? 'is-active' : ''}`}
                    onClick={() => setActiveIssue('all')}
                  >
                    ALL
                  </button>
                  {issues.map((iss) => (
                    <button
                      key={iss.no}
                      type="button"
                      className={`issue-tab ${activeIssue === iss.no ? 'is-active' : ''}`}
                      onClick={() => setActiveIssue(iss.no)}
                    >
                      {iss.label}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="issue-status mono">
                  {latestIssue.period}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* LIVING SPARK STREAM */}
        <section id="sparks" className="stream-section" aria-label="灵感条目">
          <div className="container stream-stack">
            {visibleCategories.map((cat) => (
              <div key={cat.id} id={`chapter-${cat.id}`} className="chapter">
                <header className="chapter-head">
                  <div className="chapter-left">
                    <span className="chapter-code">{cat.code}</span>
                    <h2 className="chapter-title">{cat.title}</h2>
                  </div>
                  <p className="chapter-sub">{cat.subtitle}</p>
                </header>

                <div className="chapter-body">{renderChapterCards(cat.items)}</div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* QUIET ABOUT & COLOPHON */}
      <footer id="about" className="footer-section" aria-labelledby="about-title">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-about">
              <p className="footer-kicker mono">ABOUT / {site.name}</p>
              <h2 id="about-title">{site.aboutTitle}</h2>
              <p className="footer-bio">{site.aboutText}</p>
            </div>

            <div className="footer-contact">
              <div className="contact-head">
                <div>
                  <p className="contact-brand">{site.name}</p>
                  <p className="contact-cn">{site.chineseName} · {site.cities}</p>
                </div>
                <span className="contact-tag mono">DOPE iSOUL</span>
              </div>

              <p className="contact-lead">{site.contactLead}</p>

              <div className="contact-links">
                <div className="email-row">
                  <a className="email-link mono" href={`mailto:${site.email}`}>
                    {site.email}
                  </a>
                  <button
                    type="button"
                    className="copy-btn mono"
                    onClick={() => handleCopy('email', site.email)}
                  >
                    {copiedId === 'email' ? (
                      <Check size={14} weight="bold" aria-hidden="true" />
                    ) : (
                      <CopySimple size={14} aria-hidden="true" />
                    )}
                    <span>{copiedId === 'email' ? '已复制' : '复制'}</span>
                  </button>
                </div>

                <a
                  className="ext-link mono"
                  href={site.github}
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
            <span>© {site.startedAt} {site.brand}</span>
            <span>{site.domain}</span>
            <a href="#top">回到顶部 ↑</a>
          </div>
        </div>
      </footer>
    </>
  )
}
