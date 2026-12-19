import { useSite } from '../lib/site'
import { useEffect, useRef } from 'react'
import { startHero } from '../hero/dust'
import { Link } from 'react-router-dom'
import { IGithub, ILinkedin, IMail } from './Icons'
import DitherVeil from './DitherVeil'

export default function Hero() {
  const { me: ME } = useSite()
  const ref = useRef<HTMLElement>(null)
  useEffect(() => startHero(ref.current!), [])
  const [first, ...rest] = (ME.short || ME.name).split(' ')
  return (
    <section className="hero" ref={ref} id="home" aria-label="Introduction">
      <div className="hero-veil" aria-label={`Photo of ${ME.short || ME.name}`} role="img">
        <DitherVeil src="/me-veil.jpg" fit="contain" inkColor="#07070a" paperColor="#e6eaff" rimColor="#a9b8ff" rim={0.35} pattern="floyd" pixelSize={2} brightness={0.14} contrast={1.3} revealRadius={170} softness={0.6} />
      </div>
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
        <div className="hero-social">
          <a href={ME.github} target="_blank" rel="noreferrer" aria-label="GitHub"><IGithub /></a>
          {ME.linkedin && <a href={ME.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><ILinkedin /></a>}
          {ME.email && <a href={`mailto:${ME.email}`} aria-label="Email"><IMail /></a>}
        </div>
      </div>
      <a className="hero-scroll" href="#about" aria-label="Scroll to About"><span /></a>
    </section>
  )
}
