import { Pause, Play } from '@phosphor-icons/react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { manifesto } from '../data/site'
import { useSpatialInput } from '../spatial'

export function ManifestoSection() {
  const [paused, setPaused] = useState(false)
  const { reduced } = useSpatialInput()

  return (
    <section className="manifesto section-space" aria-labelledby="manifesto-title">
      <div className="marquee" data-paused={paused}>
        <p className="marquee-single" lang="en">{manifesto.marquee}</p>
        {!reduced && (
          <>
            <div className="marquee-window" aria-hidden="true">
              <div className="marquee-track" lang="en">
                {[0, 1].map((copy) => (
                  <span className="marquee-group" key={copy}>
                    <span>{manifesto.marquee}</span><span>{manifesto.marquee}</span>
                  </span>
                ))}
              </div>
            </div>
            <button
              className="marquee-control rounded-full"
              type="button"
              onClick={() => setPaused((current) => !current)}
              aria-label={paused ? '播放文字滚动' : '暂停文字滚动'}
            >
              {paused ? <Play size={16} weight="fill" aria-hidden="true" /> : <Pause size={16} weight="fill" aria-hidden="true" />}
            </button>
          </>
        )}
      </div>
      <div className="site-shell manifesto-body">
        <header className="section-heading">
          <h2 id="manifesto-title">{manifesto.title}</h2>
        </header>
        <ul className="principles">
          {manifesto.principles.map(({ title, body }, index) => (
            <motion.li
              key={title}
              initial={reduced ? false : { opacity: 0.38, y: 19 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={reduced ? { duration: 0 } : { duration: 0.58, delay: index * 0.1 }}
              viewport={{ once: true, amount: 0.25 }}
            >
              <h3>{title}</h3>
              <p>{body}</p>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}
