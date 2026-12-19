import { useSite } from '../lib/site'
import { IGithub, ILinkedin, IMail } from './Icons'

export default function Footer() {
  const { me: ME, about: ABOUT, studies: STUDIES, achievements: ACHIEVEMENTS, skills: SKILLS } = useSite(); void ABOUT; void STUDIES; void ACHIEVEMENTS; void SKILLS

  return (
    <footer className="foot wrap">
      <span>© {new Date().getFullYear()} {ME.name}</span>
      <span className="soc">
        <a href={ME.github} target="_blank" rel="noreferrer" aria-label="GitHub"><IGithub /></a>
        {ME.linkedin && <a href={ME.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><ILinkedin /></a>}
        {ME.email && <a href={`mailto:${ME.email}`} aria-label="Email"><IMail /></a>}
      </span>
    </footer>
  )
}
