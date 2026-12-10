import { useEffect, useRef, useState } from 'react'
import { chapters } from '../data/site'
import { RepairTicket, RetailPlan, StageConsole, Waveguide } from './ChapterArtifacts'
import { StudioSimulator } from './StudioSimulator'

const artifacts = {
  repair: RepairTicket,
  retail: RetailPlan,
  keynote: StageConsole,
  screen_audio: StudioSimulator,
  waveguide: Waveguide,
}

export function ChronologicalJourney() {
  const [active, setActive] = useState(0)
  const articles = useRef<Array<HTMLElement | null>>([])

  useEffect(() => {
    let observer: IntersectionObserver
    function observe() {
      observer?.disconnect()
      const height = document.documentElement.clientHeight
      const readingLine = Math.min(height - 2, Math.max(156, Math.round(height * 0.4)))
      function update() {
        let reached = 0
        articles.current.forEach((article, position) => {
          if (article && article.getBoundingClientRect().top <= readingLine) reached = position
        })
        setActive(reached)
      }
      observer = new IntersectionObserver(update, {
        rootMargin: `-${readingLine}px 0px -${height - readingLine - 1}px 0px`,
      })
      articles.current.forEach((article) => { if (article) observer.observe(article) })
      update()
    }
    observe()
    window.addEventListener('resize', observe)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', observe)
    }
  }, [])

  return (
    <section id="journey" className="journey-section">
      <div className="wrap">
        <div className="journey-title">
          <p className="mono">SIDE A</p>
          <h2>十五年硬件现场</h2>
          <span className="mono">2011 → 2026</span>
        </div>
        <nav className="chapter-rail" aria-label="章节索引">
          {chapters.map(({ index, years }, position) => (
            <a key={index} href={`#chapter-${index}`} aria-current={active === position ? 'location' : undefined}>
              <strong>{index}</strong><span>{years.slice(0, 4)}</span>
            </a>
          ))}
        </nav>
        {chapters.map((chapter, position) => {
          const Artifact = artifacts[chapter.artifact_id as keyof typeof artifacts]
          return (
            <article id={`chapter-${chapter.index}`} key={chapter.index} className="chapter-spread"
              ref={(element) => { articles.current[position] = element }}>
              <div className="chapter-copy">
                <p className="chapter-index mono">CH.{chapter.index} <span>/</span> {chapter.years}</p>
                <p className="chapter-act">{chapter.act}</p>
                <h3>{chapter.title}</h3>
                <p className="chapter-place">{chapter.place}</p>
                <p className="chapter-story">{chapter.story}</p>
                <blockquote>「{chapter.takeaway}」</blockquote>
                <p className="chapter-stamp">{chapter.stamp}</p>
              </div>
              <div className="chapter-object"><Artifact chapter={chapter} /></div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
