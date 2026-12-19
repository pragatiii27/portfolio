import { useSite } from '../lib/site'
import { useEffect, useState } from 'react'
import Page from './Page'
import { IFile, IGithub, ILinkedin, IMail } from '../components/Icons'

export default function AboutPage() {
  const { me: ME, about: ABOUT, studies: STUDIES, achievements: ACHIEVEMENTS, skills: SKILLS, experience: EXPERIENCE } = useSite(); void ABOUT; void STUDIES; void ACHIEVEMENTS; void SKILLS

  const parts = [['intro', 'Introduction'], ...(EXPERIENCE.length ? [['experience', 'Experience']] : []), ['studies', 'Studies'], ['skills', 'Technical skills'], ...(ACHIEVEMENTS.length ? [['achievements', 'Achievements']] : []), ['interests', 'Interests']]
  const [at, setAt] = useState('intro')
  useEffect(() => {
    const on = () => { let cur = 'intro'; for (const [id] of parts) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < innerHeight * 0.35) cur = id } setAt(cur) }
    addEventListener('scroll', on, { passive: true }); return () => removeEventListener('scroll', on)
  }, [])
  const interests = ABOUT.facts.find(f => f[0] === 'Interests')?.[1].split(', ') ?? []
  return (
    <Page title="About">
      <div className="wrap about">
        <nav className="toc" aria-label="On this page">{parts.map(([id, l]) => <a key={id} href={`#${id}`} className={at === id ? 'on' : ''}>{l}</a>)}</nav>
        <aside className="me-card">
          <img src={ME.avatar} alt={ME.name} />
        </aside>
        <div className="about-body">
          <section id="intro" data-r="">
            <h1 className="big chrome">{ME.short}</h1>
            <p className="role">{ME.role} <span>| {ME.study}</span></p>
            <div className="links">
              <a href={ME.github} target="_blank" rel="noreferrer"><IGithub />GitHub</a>
              {ME.linkedin && <a href={ME.linkedin} target="_blank" rel="noreferrer"><ILinkedin />LinkedIn</a>}
              {ME.email && <a href={`mailto:${ME.email}`}><IMail />Email</a>}
              {ME.resume && <a href={ME.resume} target="_blank" rel="noreferrer"><IFile />Resume</a>}
            </div>
            {ABOUT.bio.map(t => <p key={t} className="bio">{t}</p>)}
          </section>
          {EXPERIENCE.length > 0 && <section id="experience" data-r=""><h2>Experience</h2>
            {EXPERIENCE.map(x => <div className="item" key={x.org + x.role}><div><b>{x.role}{x.org ? ` · ${x.org}` : ''}</b><span>{x.when}</span></div>{x.detail && <p>{x.detail}</p>}</div>)}
          </section>}
          <section id="studies" data-r=""><h2>Studies</h2>
            {STUDIES.map(s => <div className="item" key={s.what}><div><b>{s.place || s.what}</b><span>{s.when}</span></div><p>{s.what}</p></div>)}
          </section>
          <section id="skills" data-r=""><h2>Technical skills</h2>
            {SKILLS.map(g => <div className="sk" key={g.group}><h3>{g.group}</h3><ul className="tags">{g.items.map(i => <li key={i}>{i}</li>)}</ul></div>)}
          </section>
          {ACHIEVEMENTS.length > 0 && <section id="achievements" data-r=""><h2>Achievements</h2>{ACHIEVEMENTS.map(a => <div className="item" key={a.title}><div><b>{a.title}</b></div><p>{a.detail}</p></div>)}</section>}
          <section id="interests" data-r=""><h2>Interests</h2><ul className="tags">{interests.map(i => <li key={i}>{i}</li>)}</ul></section>
        </div>
      </div>
    </Page>
  )
}
