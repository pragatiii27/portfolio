import { useSite } from '../lib/site'
import { useEffect, useRef } from 'react'
import { startHero } from '../hero/dust'
import { Link } from 'react-router-dom'
import { IGithub, ILinkedin, IMail } from './Icons'

export default function Hero() {
  const { me: ME } = useSite()
  const ref = useRef<HTMLElement>(null)
  useEffect(() => startHero(ref.current!), [])
  const [first, ...rest] = (ME.short || ME.name).split(' ')
  return (
    <section className="hero" ref={ref} id="home" aria-label="Introduction">
      <div className="hero-orbit" aria-hidden="true">
        <div className="glow" />
        <svg viewBox="0 0 400 400">
          <g className="r1"><circle cx="200" cy="200" r="196" /><circle className="dot" cx="396" cy="200" r="3" /></g>
          <g className="r2"><circle cx="200" cy="200" r="148" strokeDasharray="2 7" /><circle className="dot" cx="200" cy="52" r="2.4" /></g>
          <g className="r3"><ellipse cx="200" cy="200" rx="198" ry="62" /><circle className="dot" r="2.2"><animateMotion dur="48s" repeatCount="indefinite" path="M2,200 a198,62 0 1,0 396,0 a198,62 0 1,0 -396,0" /></circle></g>
        </svg>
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
