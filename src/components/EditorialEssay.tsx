import { essay } from '../data/site'

export function EditorialEssay() {
  return (
    <section id="about" className="essay-section">
      <div className="wrap essay-grid">
        <div>
          <h2 className="section-label">{essay.title}</h2>
          <p className="essay-pull">{essay.lead}</p>
          <div className="essay-prose">
            {essay.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </div>
        <dl className="margin-ledger">
          {essay.margin_notes.map(({ key, value }) => (
            <div key={key}><dt>{key}</dt><dd>{value}</dd></div>
          ))}
        </dl>
      </div>
    </section>
  )
}
