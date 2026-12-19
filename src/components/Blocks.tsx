import { useSite } from '../lib/site'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { listPublished } from '../lib/projects'
import type { Project } from '../lib/types'
import ProjectArt from './ProjectArt'
import { IArrow, IFile, IGithub, ILinkedin, IMail } from './Icons'

export function useProjects() {
  const [list, setList] = useState<Project[] | null>(null)
  const [err, setErr] = useState('')
  useEffect(() => { listPublished().then(setList).catch(e => setErr(e.message ?? 'Could not load projects.')) }, [])
  return { list, err }
}

export const Tech = ({ items }: { items: string[] }) => <ul className="tags">{items.map(t => <li key={t}>{t}</li>)}</ul>

/** One project card, used on the home strip and the Work page. */
export function Card({ p, long = false }: { p: Project; long?: boolean }) {
  const [peek, setPeek] = useState(false), [ready, setReady] = useState(false), [k, setK] = useState(0.3)
  const timer = useRef<number>(0)
  const canPeek = !!p.live_demo_url && typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches
  const enter = (e: React.MouseEvent<HTMLElement>) => { setK(e.currentTarget.clientWidth / 1280); if (canPeek) timer.current = window.setTimeout(() => setPeek(true), 450) }
  const leave = () => window.clearTimeout(timer.current)
  return (
    <article className="card-p" data-r="">
      <Link to={`/projects/${p.slug}`} className="card-img" aria-label={`Open ${p.title}`} style={{ ['--pa' as string]: p.accent_color }} onMouseEnter={enter} onMouseLeave={leave}>
        <ProjectArt p={p} />
        {peek && <span className={`peek${ready ? ' on' : ''}`} aria-hidden="true">
          <iframe style={{ transform: `scale(${k})` }} src={p.live_demo_url!} title="" tabIndex={-1} loading="lazy" sandbox="allow-scripts allow-same-origin" onLoad={() => setReady(true)} />
          <b>{ready ? 'Live site' : 'Loading live site…'}</b>
        </span>}
      </Link>
      <div className="card-row">
        <h3><Link to={`/projects/${p.slug}`}>{p.title}</Link></h3>
        {p.featured && <span className="flag">Featured</span>}
      </div>
      {long ? <p className="card-desc">{p.description || p.tagline}</p> : <p className="card-desc">{p.tagline}</p>}
      <div className="card-row bottom">
        <Tech items={p.technologies.slice(0, long ? 99 : 4)} />
      </div>
      <div className="card-row actions">
        {p.live_demo_url
          ? <a className="cbtn live" href={p.live_demo_url} target="_blank" rel="noreferrer"><i aria-hidden="true" />Live demo</a>
          : <span className="cbtn off" title={p.deploy_note || undefined}>No live demo</span>}
        {p.github_url && <a className="cbtn" href={p.github_url} target="_blank" rel="noreferrer"><IGithub />GitHub</a>}
        <Link className="cbtn more" to={`/projects/${p.slug}`} aria-label={`${p.title}: full case study`}>Case study <IArrow /></Link>
      </div>
    </article>
  )
}

/** Home: slowly moving strip of projects. Pauses on hover; still when motion is reduced. */
export function WorkStrip() {
  const { list } = useProjects()
  if (!list?.length) return null
  const loop = list.length < 4 ? [...list, ...list, ...list] : list
  return (
    <section className="sec strip-sec" aria-labelledby="sw-h">
      <div className="wrap sec-top" data-r=""><h2 id="sw-h">Selected work</h2><Link className="more" to="/work">All projects <IArrow /></Link></div>
      <div className="strip" data-r="" style={{ ['--i' as string]: 2 }} tabIndex={0} aria-label="Projects, scroll sideways">
        <div className="track">
          {[...loop, ...loop].map((p, i) => <div className="slot" key={i} aria-hidden={i >= loop.length || undefined}><Card p={p} /></div>)}
        </div>
      </div>
    </section>
  )
}

export function SkillsBlock() {
  const { skills } = useSite()
  if (!skills.length) return null
  return (
    <section className="sec" aria-labelledby="sk-h">
      <div className="wrap">
        <div className="skills-h" data-r=""><h2 id="sk-h">Skills</h2><p>What I build with, the tools I ship with, and how I work with a team.</p></div>
        <div className="skgrid">
          {skills.map((g, i) => (
            <div className="skc" key={g.group} data-r="" style={{ ['--i' as string]: i % 4 }}>
              <h3>{g.group}</h3>
              <ul>{g.items.map(t => <li key={t}>{t}</li>)}</ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function AboutTeaser() {
  const { me: ME, about: ABOUT, studies: STUDIES, achievements: ACHIEVEMENTS, skills: SKILLS } = useSite(); void ABOUT; void STUDIES; void ACHIEVEMENTS; void SKILLS

  return (
    <section className="sec" id="about" aria-label="About">
      <div className="wrap teaser" data-r="">
        <img className="ava-lg" src={ME.avatar} alt={ME.name} />
        <div>
          <h2>{ABOUT.bio[0]}</h2>
          <p>{ABOUT.bio[1]}</p>
          <Link className="btn" to="/about">More about me <IArrow /></Link>
        </div>
      </div>
    </section>
  )
}

export function ContactBlock({ big = false }: { big?: boolean }) {
  const { me: ME, about: ABOUT, studies: STUDIES, achievements: ACHIEVEMENTS, skills: SKILLS } = useSite(); void ABOUT; void STUDIES; void ACHIEVEMENTS; void SKILLS

  return (
    <section className={`sec contact${big ? ' big-c' : ''}`}>
      <div className="wrap">
        <div className="cbox">
          {big ? <h1 className="big chrome">Let's talk</h1> : <h2>Want to work together?</h2>}
          <p>Open to full-stack and AI/ML internships and roles.{ME.email ? ' The fastest way to reach me is email.' : ''}</p>
          {ME.email && <a className="mail" href={`mailto:${ME.email}`}>{ME.email}</a>}
          <div className="row">
            <a className="btn" href={ME.github} target="_blank" rel="noreferrer"><IGithub />GitHub</a>
            {ME.linkedin && <a className="btn" href={ME.linkedin} target="_blank" rel="noreferrer"><ILinkedin />LinkedIn</a>}
            {ME.resume && <a className="btn solid" href={ME.resume} target="_blank" rel="noreferrer"><IFile />Resume</a>}
            {!big && <Link className="btn" to="/contact"><IMail />Contact page</Link>}
          </div>
        </div>
      </div>
    </section>
  )
}
