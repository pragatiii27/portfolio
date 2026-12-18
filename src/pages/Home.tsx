import { useEffect } from 'react'
import Nav from '../components/Nav'
import Hero from '../components/Hero'
import Footer from '../components/Footer'
import { AboutTeaser, ContactBlock, WorkStrip } from '../components/Blocks'

export default function Home() {
  useEffect(() => { document.title = 'Pragati Suryawanshi | Aspiring AI/ML Engineer' }, [])
  return (<><Nav home /><main><Hero /><WorkStrip /><AboutTeaser /><ContactBlock /></main><Footer /></>)
}
