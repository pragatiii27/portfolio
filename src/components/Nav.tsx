import { useSite } from '../lib/site'
import { Link, NavLink } from 'react-router-dom'
import { IGrid, IHome, IMail, IUser } from './Icons'

const LINKS = [
  { to: '/', label: 'Home', icon: <IHome /> },
  { to: '/about', label: 'About', icon: <IUser /> },
  { to: '/work', label: 'Work', icon: <IGrid /> },
  { to: '/contact', label: 'Contact', icon: <IMail /> },
]

/** Floating pill menu. On the home page it fades in once the intro finishes. */
export default function Nav({ home = false }: { home?: boolean }) {
  const { me: ME, about: ABOUT, studies: STUDIES, achievements: ACHIEVEMENTS, skills: SKILLS } = useSite(); void ABOUT; void STUDIES; void ACHIEVEMENTS; void SKILLS

  return (
    <header className={`nav${home ? ' home' : ''}`}>
      <Link className="me" to="/">{ME.short}</Link>
      <nav className="pill" aria-label="Main">
        {LINKS.map(l => (
          <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => (isActive ? 'on' : '')}>
            {l.icon}<span>{l.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="right">
        {ME.resume && <a className="btn cv" href={ME.resume} target="_blank" rel="noreferrer">Resume</a>}
        <Link to="/about" className="ava" aria-label="About Pragati"><img src={ME.avatar} alt="" /></Link>
      </div>
    </header>
  )
}
