import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ProjectArt from '../../components/ProjectArt'
import { getById, listAll, saveProject, uploadImage, uploadVideo } from '../../lib/projects'
import { CATEGORIES, type Project, type Screenshot } from '../../lib/types'
import { useToast } from './ui'

const EMPTY: Omit<Project, 'id'> = { title: '', slug: '', tagline: '', description: '', problem_statement: '', solution: '', architecture: [], deploy_note: '', features: [], workflow: [], technologies: [], category: 'AI platform', thumbnail_url: null, video_url: null, screenshots: [], github_url: null, live_demo_url: null, accent_color: '#8FA8FF', featured: false, published: false, display_order: 0 }
const ACCENTS = ['#8FA8FF', '#A99BEF', '#86C9BB', '#C9CDD8', '#9CC3E6', '#B7A8C9']
const slugify = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60)
const lines = (s: string) => s.split('\n').map(x => x.trim()).filter(Boolean)
const okUrl = (s: string) => !s || /^https:\/\/[^\s.]+\.[^\s]+$/.test(s)

export default function ProjectForm() {
  const { id } = useParams(), nav = useNavigate()
  const [f, setF] = useState<Omit<Project, 'id'> | null>(id ? null : EMPTY)
  const [feat, setFeat] = useState(''), [flow, setFlow] = useState(''), [tech, setTech] = useState(''), [arch, setArch] = useState('')
  const [slugTouched, setSlugTouched] = useState(!!id)
  const [errs, setErrs] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(''), [toast, say] = useToast()
  const thumbIn = useRef<HTMLInputElement>(null), shotIn = useRef<HTMLInputElement>(null), vidIn = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (id) getById(id).then(p => { if (!p) return say('Project not found', true); const { id: _, created_at, updated_at, ...rest } = p; void _; void created_at; void updated_at; setF(rest); setFeat(p.features.join('\n')); setFlow(p.workflow.join('\n')); setArch(p.architecture.map(a => `${a.layer}: ${a.detail}`).join('\n')) }).catch(e => say(e.message, true))
    else listAll().then(l => setF(x => x && { ...x, display_order: l.length + 1 })).catch(() => {})
  }, [id])
  if (!f) return <p className="state">Loading…</p>
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => { setF({ ...f, [k]: v }); if (errs[k as string]) setErrs({ ...errs, [k]: '' }) }

  const addTech = (raw: string) => { const t = raw.trim().replace(/,$/, ''); if (t && !f.technologies.includes(t)) set('technologies', [...f.technologies, t]); setTech('') }
  const up = async (files: FileList | null, kind: 'thumb' | 'shot') => {
    if (!files?.length) return
    if (!f.slug) return setErrs({ ...errs, slug: 'Add a title and slug before uploading images.' })
    setBusy(kind === 'thumb' ? 'Uploading thumbnail…' : `Uploading ${files.length} image${files.length > 1 ? 's' : ''}…`)
    try {
      if (kind === 'thumb') set('thumbnail_url', await uploadImage(files[0], f.slug))
      else { const urls = await Promise.all([...files].map(x => uploadImage(x, f.slug))); setF(cur => cur && { ...cur, screenshots: [...cur.screenshots, ...urls.map(url => ({ url, alt: '' }))] }) }
      say('Image uploaded')
    } catch (e) { say((e as Error).message, true) }
    setBusy('')
  }
  const upVideo = async (files: FileList | null) => {
    if (!files?.length) return
    if (!f.slug) return setErrs({ ...errs, slug: 'Add a title and slug before uploading a video.' })
    setBusy('Uploading video…')
    try { set('video_url', await uploadVideo(files[0], f.slug)); say('Video uploaded') } catch (e) { say((e as Error).message, true) }
    setBusy('')
  }
  const shot = (i: number, s: Screenshot | null) => { const l = [...f.screenshots]; if (s) l[i] = s; else l.splice(i, 1); set('screenshots', l) }
  const moveShot = (i: number, d: number) => { const l = [...f.screenshots]; const [x] = l.splice(i, 1); l.splice(i + d, 0, x); set('screenshots', l) }

  const validate = (publish: boolean) => {
    const e: Record<string, string> = {}
    if (!f.title.trim()) e.title = 'Give the project a title.'
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(f.slug)) e.slug = 'Use lowercase letters, numbers and single hyphens, like my-project.'
    if (!okUrl(f.github_url ?? '')) e.github_url = 'Use a full link starting with https://'
    if (!okUrl(f.live_demo_url ?? '')) e.live_demo_url = 'Use a full link starting with https://'
    if (publish) {
      if (!f.tagline.trim()) e.tagline = 'Add a one-line tagline before publishing.'
      if (!f.description.trim()) e.description = 'Add a description before publishing.'
      if (!f.technologies.length) e.technologies = 'Add at least one technology before publishing.'
    }
    setErrs(e); return !Object.keys(e).length
  }
  const save = async (publish: boolean) => {
    const data = { ...f, published: publish, features: lines(feat), workflow: lines(flow), architecture: lines(arch).map(l => { const i = l.indexOf(':'); return i > 0 ? { layer: l.slice(0, i).trim(), detail: l.slice(i + 1).trim() } : { layer: 'Notes', detail: l } }), deploy_note: f.deploy_note.trim(), github_url: f.github_url || null, live_demo_url: f.live_demo_url || null, title: f.title.trim(), tagline: f.tagline.trim() }
    if (!validate(publish)) return say('Fix the highlighted fields first.', true)
    setBusy('Saving…')
    try {
      const saved = await saveProject(id ?? null, data)
      say(publish ? `${saved.title} is live` : `${saved.title} saved as a draft`)
      if (!id) nav(`/admin/edit/${saved.id}`, { replace: true }); else setF({ ...data })
    } catch (e) { say((e as Error).message, true) }
    setBusy('')
  }
  const err = (k: string) => errs[k] && <span className="err" id={`${k}-e`}>{errs[k]}</span>
  const inv = (k: string) => (errs[k] ? { 'aria-invalid': true, 'aria-describedby': `${k}-e` } : {})

  return (
    <>
      <div className="ad-bar"><h1>{id ? `Edit ${f.title || 'project'}` : 'Add project'}</h1><Link className="btn" to="/admin">Back to projects</Link></div>
      <form className="form" onSubmit={e => { e.preventDefault(); save(f.published) }} noValidate>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <section className="card"><h2>Basics</h2>
            <div className="two">
              <div className="f"><label htmlFor="title">Title</label><input id="title" type="text" value={f.title} {...inv('title')} onChange={e => { const v = e.target.value; setF({ ...f, title: v, slug: slugTouched ? f.slug : slugify(v) }) }} />{err('title')}</div>
              <div className="f"><label htmlFor="slug">Slug</label><input id="slug" type="text" value={f.slug} {...inv('slug')} onChange={e => { setSlugTouched(true); set('slug', e.target.value) }} /><small>Page address: /projects/{f.slug || 'your-slug'}</small>{err('slug')}</div>
            </div>
            <div className="f"><label htmlFor="tag">Tagline</label><input id="tag" type="text" maxLength={160} value={f.tagline} {...inv('tagline')} onChange={e => set('tagline', e.target.value)} /><small>One line, shown in the project list.</small>{err('tagline')}</div>
            <div className="two">
              <div className="f"><label htmlFor="cat">Category</label><select id="cat" value={f.category} onChange={e => set('category', e.target.value)}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></div>
              <div className="f"><label htmlFor="ord">Display order</label><input id="ord" type="number" min={0} value={f.display_order} onChange={e => set('display_order', +e.target.value)} /><small>Lower numbers show first.</small></div>
            </div>
            <div className="f"><span className="lbl">Technologies</span>
              <div className="chips" {...inv('technologies')}>{f.technologies.map(t => <span key={t}>{t}<button type="button" aria-label={`Remove ${t}`} onClick={() => set('technologies', f.technologies.filter(x => x !== t))}>×</button></span>)}
                <input aria-label="Add a technology" placeholder="Type and press Enter" value={tech} onChange={e => (e.target.value.endsWith(',') ? addTech(e.target.value) : setTech(e.target.value))} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTech(tech) } if (e.key === 'Backspace' && !tech && f.technologies.length) set('technologies', f.technologies.slice(0, -1)) }} onBlur={() => tech && addTech(tech)} /></div>{err('technologies')}</div>
          </section>
          <section className="card"><h2>Story</h2>
            <div className="f"><label htmlFor="desc">Description</label><textarea id="desc" maxLength={4000} value={f.description} {...inv('description')} onChange={e => set('description', e.target.value)} />{err('description')}</div>
            <div className="f"><label htmlFor="prob">Problem statement</label><textarea id="prob" maxLength={3000} value={f.problem_statement} onChange={e => set('problem_statement', e.target.value)} /><small>What was wrong before this existed?</small></div>
            <div className="f"><label htmlFor="sol">The approach</label><textarea id="sol" maxLength={3000} value={f.solution} onChange={e => set('solution', e.target.value)} /><small>How the project solves the problem.</small></div>
            <div className="f"><label htmlFor="arch">How it's built</label><textarea id="arch" value={arch} onChange={e => setArch(e.target.value)} /><small>One layer per line, like "API: Express with Zod validation".</small></div>
            <div className="two">
              <div className="f"><label htmlFor="feat">Main features</label><textarea id="feat" value={feat} onChange={e => setFeat(e.target.value)} /><small>One per line.</small></div>
              <div className="f"><label htmlFor="flow">How it works</label><textarea id="flow" value={flow} onChange={e => setFlow(e.target.value)} /><small>One step per line, in order.</small></div>
            </div>
          </section>
          <section className="card"><h2>Images</h2>
            <div className="f"><span className="lbl">Thumbnail</span>
              {f.thumbnail_url ? <div className="thumb"><ProjectArt p={{ ...f, id: 'x' }} /><button type="button" className="btn" onClick={() => set('thumbnail_url', null)}>Remove</button></div>
                : <button type="button" className="drop" onClick={() => thumbIn.current?.click()}>Choose a thumbnail (JPG, PNG or WebP)</button>}
              <input ref={thumbIn} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={e => { up(e.target.files, 'thumb'); e.target.value = '' }} /></div>
            <div className="f"><span className="lbl">Preview video</span>
              {f.video_url ? <div className="thumb"><video src={f.video_url} muted loop autoPlay playsInline style={{ width: '100%', borderRadius: 10 }} /><button type="button" className="btn" onClick={() => set('video_url', null)}>Remove</button></div>
                : <button type="button" className="drop" onClick={() => vidIn.current?.click()}>Choose a short screen recording (MP4 or WebM, up to 25 MB)</button>}
              <input ref={vidIn} type="file" accept="video/mp4,video/webm" hidden onChange={e => { upVideo(e.target.files); e.target.value = '' }} />
              <small>It plays silently on a loop on your card and project page. 6 to 12 seconds works best.</small></div>
            <div className="f"><span className="lbl">Screenshots</span>
              {f.screenshots.length > 0 && <div className="shotlist">{f.screenshots.map((s, i) => (
                <figure key={s.url}><img src={s.url} alt="" /><input aria-label={`Caption for screenshot ${i + 1}`} placeholder="Caption" value={s.alt} onChange={e => shot(i, { ...s, alt: e.target.value })} />
                  <div className="row"><button type="button" className="ib" aria-label="Move left" disabled={!i} onClick={() => moveShot(i, -1)}>◀</button><button type="button" className="ib" aria-label="Move right" disabled={i === f.screenshots.length - 1} onClick={() => moveShot(i, 1)}>▶</button><button type="button" className="btn danger" style={{ minHeight: 30, padding: '0 10px', fontSize: 13 }} onClick={() => shot(i, null)}>Remove</button></div></figure>))}</div>}
              <button type="button" className="drop" onClick={() => shotIn.current?.click()}>Add screenshots (you can pick several)</button>
              <input ref={shotIn} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={e => { up(e.target.files, 'shot'); e.target.value = '' }} />
              <small>Images are resized to WebP in your browser before upload. Removing one here takes it off the page when you save.</small></div>
          </section>
        </div>
        <div className="side">
          <section className="card"><h2>Publish</h2>
            <label className="sw"><input type="checkbox" checked={f.featured} onChange={e => set('featured', e.target.checked)} />Featured project</label>
            <p style={{ color: 'var(--dim)', fontSize: 14 }}>Status: <b style={{ color: '#fff' }}>{f.published ? 'Live on the site' : 'Draft, only you can see it'}</b></p>
            {busy && <p role="status" style={{ fontSize: 14 }}>{busy}</p>}
            <button type="button" className="btn solid" disabled={!!busy} onClick={() => save(true)}>{f.published ? 'Save changes' : 'Publish'}</button>
            <button type="button" className="btn" disabled={!!busy} onClick={() => save(false)}>{f.published ? 'Unpublish and save as draft' : 'Save draft'}</button>
          </section>
          <section className="card"><h2>Links</h2>
            <div className="f"><label htmlFor="gh">GitHub URL</label><input id="gh" type="url" placeholder="https://github.com/…" value={f.github_url ?? ''} {...inv('github_url')} onChange={e => set('github_url', e.target.value)} />{err('github_url')}</div>
            <div className="f"><label htmlFor="demo">Live demo URL</label><input id="demo" type="url" placeholder="https://…" value={f.live_demo_url ?? ''} {...inv('live_demo_url')} onChange={e => set('live_demo_url', e.target.value)} />{err('live_demo_url')}<small>Leave empty if it isn't deployed. Never use a placeholder link.</small></div>
            <div className="f"><label htmlFor="dn">Deployment note</label><input id="dn" type="text" maxLength={400} value={f.deploy_note} onChange={e => set('deploy_note', e.target.value)} /><small>Optional. Why there's no demo, or what to expect (e.g. "first load takes a minute").</small></div>
          </section>
          <section className="card"><h2>Look</h2>
            <div className="f"><span className="lbl">Accent colour</span><div className="swatches">{ACCENTS.map(c => <button type="button" key={c} aria-label={`Accent ${c}`} aria-pressed={f.accent_color === c} style={{ background: c }} onClick={() => set('accent_color', c)} />)}<input type="color" aria-label="Custom accent colour" value={f.accent_color} onChange={e => set('accent_color', e.target.value)} /></div><small>Used for the glow behind the project card until you upload a thumbnail.</small></div>
            <ProjectArt p={{ ...f, id: 'x' }} />
          </section>
        </div>
      </form>
      {toast}
    </>
  )
}
