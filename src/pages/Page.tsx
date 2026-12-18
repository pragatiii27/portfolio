import { useEffect, type ReactNode } from 'react'
import Nav from '../components/Nav'
import Footer from '../components/Footer'

/** Shared frame for the inner pages. */
export default function Page({ title, children }: { title: string; children: ReactNode }) {
  useEffect(() => { document.title = `${title} | Pragati Suryawanshi`; document.body.classList.add('intro-done'); scrollTo({ top: 0 }) }, [title])
  return (<><Nav /><main className="inner">{children}</main><Footer /></>)
}
