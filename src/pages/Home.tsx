import { useEffect } from 'react'
import Nav from '../components/Nav'
import Hero from '../components/Hero'
import Footer from '../components/Footer'
import { AboutTeaser, ContactBlock, SkillsBlock, WorkStrip } from '../components/Blocks'

export default function Home() {
  useEffect(() => { document.title = 'Pragati Suryawanshi | Full-Stack Developer' }, [])
  return (<><Nav home /><main><Hero /><AboutTeaser /><SkillsBlock /><WorkStrip /><ContactBlock /></main><Footer /></>)
}
