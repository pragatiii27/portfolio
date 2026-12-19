import { useSite } from '../lib/site'
import { useEffect, useRef } from 'react'
import { startHero } from '../hero/dust'
import { Link } from 'react-router-dom'

export default function Hero() {
  const { me: ME, about: ABOUT, studies: STUDIES, achievements: ACHIEVEMENTS, skills: SKILLS } = useSite(); void ABOUT; void STUDIES; void ACHIEVEMENTS; void SKILLS
  const tools = SKILLS.find(g => /^tools/i.test(g.group))?.items ?? []
  const soft = SKILLS.find(g => /soft/i.test(g.group))?.items ?? []
  const tech = [...new Set(SKILLS.filter(g => !/tools|soft/i.test(g.group)).flatMap(g => g.items.slice(0, 2)))].slice(0, 9)
  const rows: [string, string, string[]][] = [['Build with', 's1', tech], ['Ship with', 's2', tools], ['Work style', 's3', soft]]

  const ref = useRef<HTMLElement>(null)
  useEffect(() => startHero(ref.current!), [])
  return (
    <section className="hero" ref={ref} id="home" aria-label="Introduction">
      <canvas aria-hidden="true" />
      <h1 className="hero-word" aria-label={`${ME.name}, portfolio`} />
      <dl className="hero-skills" aria-label="Skills">
        {rows.filter(r => r[2].length).map(([label, c, items]) => (
          <div key={label} className={c}><dt>{label}</dt><dd><ul>{items.map(t => <li key={t}>{t}</li>)}</ul></dd></div>
        ))}
      </dl>
      <div className="hero-sub">
        <p>{ME.role} <i>| {ME.study}</i></p>
        <div className="acts">
          <Link className="btn solid" to="/work">Explore my work</Link>
          {ME.resume && <a className="btn" href={ME.resume} target="_blank" rel="noreferrer">Download resume</a>}
          <button className="btn replay">Replay</button>
        </div>
      </div>
    </section>
  )
}
