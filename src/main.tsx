import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { lenis, startFx } from './lib/fx'
import Home from './pages/Home'
import ProjectPage from './pages/ProjectPage'
import AboutPage from './pages/AboutPage'
import WorkPage from './pages/WorkPage'
import ContactPage from './pages/ContactPage'
import { lazy, Suspense } from 'react'
const AdminApp = lazy(() => import('./pages/admin/AdminApp'))
import './styles.css'
import { startReveal } from './lib/reveal'
startReveal()
startFx()

/** Each page change fades the new page in and jumps the smooth scroller back to the top. */
function Pages() {
  const loc = useLocation()
  useEffect(() => { lenis?.scrollTo(0, { immediate: true }) }, [loc.pathname])
  return (
    <div className="page-fx" key={loc.pathname}>
      <Routes location={loc}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/work" element={<WorkPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/projects/:slug" element={<ProjectPage />} />
        <Route path="/admin/*" element={<Suspense fallback={null}><AdminApp /></Suspense>} />
        <Route path="*" element={<Home />} />
      </Routes>
    </div>
  )
}
import { SiteProvider } from './lib/site'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SiteProvider>
    <BrowserRouter>
      <Pages />
    </BrowserRouter>
    </SiteProvider>
  </StrictMode>,
)
