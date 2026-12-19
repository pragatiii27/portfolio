import { useSite } from '../lib/site'
import { useEffect, useRef } from 'react'
import { startHero } from '../hero/dust'
import { Link } from 'react-router-dom'
import { IGithub, ILinkedin, IMail } from './Icons'
import { useProjects } from './Blocks'

export default function Hero() {
  const { me: ME, experience } = useSite()
  const { list } = useProjects()
  const live = (list ?? []).filter(p => p.live_demo_url)
  const picks = [...(list ?? []).filter(p => p.featured), ...live].filter((p, i, a) => a.indexOf(p) === i).slice(0, 3)
  const org = experience[0]?.org.match(/\(([^)]+)\)/)?.[1] ?? experience[0]?.org
  const ref = useRef<HTMLElement>(null)
  useEffect(() => startHero(ref.current!), [])
  const [first, ...rest] = (ME.short || ME.name).split(' ')
  return (
    <section className="hero" ref={ref} id="home" aria-label="Introduction">
      <canvas aria-hidden="true" />
      <h1 className="hero-word" aria-hidden="true" />
      <div className="hero-sub">
        <span className="hero-pill"><i aria-hidden="true" />Open to internships</span>
        <h2 className="hero-name"><span>{first}</span> <span className="last">{rest.join(' ')}</span></h2>
        <p className="hero-role">{ME.role} <i>| {ME.study}</i></p>
        <div className="acts">
          <Link className="btn solid" to="/work">Explore my work</Link>
          {ME.resume && <a className="btn" href={ME.resume} target="_blank" rel="noreferrer">Resume</a>}
          <button className="btn replay">Replay</button>
        </div>
        {list && <dl className="hero-stats">
          <div><dt>{list.length}</dt><dd>projects</dd></div>
          <div><dt>{live.length}</dt><dd>live demos</dd></div>
          {org && <div><dt>{org}</dt><dd>{experience[0].role.toLowerCase() || 'experience'}</dd></div>}
        </dl>}
        <div className="hero-social">
          <a href={ME.github} target="_blank" rel="noreferrer" aria-label="GitHub"><IGithub /></a>
          {ME.linkedin && <a href={ME.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><ILinkedin /></a>}
          {ME.email && <a href={`mailto:${ME.email}`} aria-label="Email"><IMail /></a>}
        </div>
      </div>
      <div className="hero-cards" aria-label="Featured projects">
        {picks.map((p, i) => (
          <Link key={p.id} to={`/projects/${p.slug}`} className={`hcard c${i}`} style={{ ['--pa' as string]: p.accent_color }}>
            <b>{p.title}</b><span>{p.live_demo_url ? 'Live' : p.category}</span>
          </Link>
        ))}
      </div>
      <a className="hero-scroll" href="#about" aria-label="Scroll to About"><span /></a>
    </section>
  )
}
