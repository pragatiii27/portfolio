import type { Project } from '../lib/types'

/** The project's thumbnail, or a lettered card in its accent colour until one is uploaded. */
export default function ProjectArt({ p, className = '' }: { p: Project; className?: string }) {
  return (
    <div className={`art ${className}`} style={{ ['--a' as string]: p.accent_color + '55' }}>
      {p.thumbnail_url ? <img src={p.thumbnail_url} alt={`${p.title} preview`} loading="lazy" /> : <div className="ph" aria-hidden="true"><span>{p.title}</span></div>}
    </div>
  )
}
