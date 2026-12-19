import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Nav from '../components/Nav'
import Footer from '../components/Footer'
import ProjectArt from '../components/ProjectArt'
import { getPublished, listPublished } from '../lib/projects'
import type { Project } from '../lib/types'

export default function ProjectPage() {
  const { slug = '' } = useParams()
  const [p, setP] = useState<Project | null | undefined>(undefined)
  const [next, setNext] = useState<Project | null>(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    document.body.classList.add('intro-done'); scrollTo({ top: 0 }); setP(undefined)
    getPublished(slug).then(x => { setP(x); if (x) document.title = `${x.title} | Pragati Suryawanshi` }).catch(e => setErr(e.message))
    listPublished().then(all => { const i = all.findIndex(x => x.slug === slug); setNext(all.length > 1 ? all[(i + 1) % all.length] : null) }).catch(() => {})
  }, [slug])

  if (err) return <><Nav /><main className="pp wrap"><p className="state">This project couldn't load: {err}</p></main></>
  if (p === undefined) return <><Nav /><main className="pp wrap"><p className="state">Loading…</p></main></>
  if (p === null) return <><Nav /><main className="pp wrap"><Link className="back" to="/work">All work</Link><h1 className="big chrome">Not found</h1><p className="lead">This project doesn't exist or isn't published.</p></main></>

  const text = (title: string, body: string) => body && <section data-r=""><h2>{title}</h2><p>{body}</p></section>
  return (
    <>
      <Nav />
      <main className="pp wrap" style={{ ['--pa' as string]: p.accent_color }}>
        <Link className="back" to="/work">All work</Link>
        <h1 className="big chrome" style={{ ['--n' as string]: Math.max(p.title.length, 5) }}>{p.title}</h1>
        <div className="top">
          <p className="lead">{p.tagline}</p>
          <div className="links">
            {p.live_demo_url && <a className="btn solid" href={p.live_demo_url} target="_blank" rel="noreferrer">Open live demo</a>}
            {p.github_url && <a className={`btn${p.live_demo_url ? '' : ' solid'}`} href={p.github_url} target="_blank" rel="noreferrer">View code on GitHub</a>}
            {!p.live_demo_url && <span className="nodemo">No live demo</span>}
          </div>
        </div>
        {p.deploy_note && <p className="dnote">{p.deploy_note}</p>}
        <div className="cover"><ProjectArt p={p} /></div>
        <div className="blocks">
          {text('Overview', p.description)}
          <section data-r=""><h2>Built with</h2><ul className="tags">{p.technologies.map(t => <li key={t}>{t}</li>)}</ul>{p.category && <p style={{ marginTop: 16, color: 'var(--dim)', fontSize: 16 }}>{p.category}</p>}</section>
          {text('The problem', p.problem_statement)}
          {text('The approach', p.solution)}
        </div>
        {p.architecture.length > 0 && <section className="wide" data-r=""><h2>How it's built</h2><div className="arch">{p.architecture.map(a => <div key={a.layer}><h3>{a.layer}</h3><p>{a.detail}</p></div>)}</div></section>}
        {p.workflow.length > 0 && <section className="wide" data-r=""><h2>How it flows</h2><ol className="steps">{p.workflow.map((s, i) => <li key={i}><b>Step {i + 1}</b>{s}</li>)}</ol></section>}
        {p.features.length > 0 && <section className="wide" data-r=""><h2>Main features</h2><ul className="feats">{p.features.map(f => <li key={f}>{f}</li>)}</ul></section>}
        {p.screenshots.length > 0 && <section className="wide" data-r=""><h2>Screens</h2><div className="shots">{p.screenshots.map(s => <figure key={s.url}><img src={s.url} alt={s.alt || `${p.title} screenshot`} loading="lazy" />{s.alt && <figcaption>{s.alt}</figcaption>}</figure>)}</div></section>}
        {next && <div className="next"><span style={{ color: 'var(--dim)' }}>Next project</span><Link className="big chrome" style={{ ['--n' as string]: Math.max(next.title.length, 6) }} to={`/projects/${next.slug}`}>{next.title}</Link></div>}
      </main>
      <Footer />
    </>
  )
}
