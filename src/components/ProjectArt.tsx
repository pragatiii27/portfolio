import type { Project } from '../lib/types'

/** The project's thumbnail, or a lettered card in its accent colour until one is uploaded. */
export default function ProjectArt({ p, className = '' }: { p: Project; className?: string }) {
  return (
    <div className={`art ${className}`} style={{ ['--a' as string]: p.accent_color + '55' }}>
      {p.video_url ? <Loop p={p} />
        : p.thumbnail_url ? <img src={p.thumbnail_url} alt={`${p.title} preview`} loading="lazy" /> : <div className="ph" aria-hidden="true"><span>{p.title}</span></div>}
    </div>
  )
}

/** Muted loop that only plays while on screen; a still poster for reduced motion. */
function Loop({ p }: { p: Project }) {
  const poster = p.thumbnail_url ?? p.screenshots[0]?.url
  const still = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (still && poster) return <img src={poster} alt={`${p.title} preview`} loading="lazy" />
  return (
    <video src={p.video_url!} poster={poster} muted loop playsInline preload="metadata" aria-label={`${p.title} in use`}
      ref={v => {
        if (!v || still) return
        const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause() }, { threshold: 0.3 })
        io.observe(v)
        return () => io.disconnect()
      }} />
  )
}
