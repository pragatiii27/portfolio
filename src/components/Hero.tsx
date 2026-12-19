import { useSite } from '../lib/site'
import { useEffect, useRef } from 'react'
import { startHero } from '../hero/dust'
import { Link } from 'react-router-dom'

export default function Hero() {
  const { me: ME, about: ABOUT, studies: STUDIES, achievements: ACHIEVEMENTS, skills: SKILLS } = useSite(); void ABOUT; void STUDIES; void ACHIEVEMENTS; void SKILLS

  const ref = useRef<HTMLElement>(null)
  useEffect(() => startHero(ref.current!), [])
  return (
    <section className="hero" ref={ref} id="home" aria-label="Introduction">
      <canvas aria-hidden="true" />
      <h1 className="hero-word" aria-label={`${ME.name}, portfolio`} />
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
