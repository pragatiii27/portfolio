import { useEffect, useRef, useState } from 'react'
import { loadSite, removeFile, saveSite, uploadResume, useReloadSite, type Site } from '../../lib/site'
import { useToast } from './ui'

const okUrl = (s: string) => !s || /^https:\/\/[^\s.]+\.[^\s]+$/.test(s)
const okMail = (s: string) => !s || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)

/** /admin/profile — contact links, resume, bio, experience, studies, skills and achievements. */
export default function ProfileForm() {
  const [s, setS] = useState<Site | null>(null)
  const [skills, setSkills] = useState('')
  const [busy, setBusy] = useState(''), [toast, say] = useToast()
  const [errs, setErrs] = useState<Record<string, string>>({})
  const pdfIn = useRef<HTMLInputElement>(null)
  const reloadSite = useReloadSite()

  useEffect(() => {
    loadSite().then(x => { setS(x); setSkills(x.skills.map(g => `${g.group}: ${g.items.join(', ')}`).join('\n')) }).catch(e => say(e.message, true))
  }, [])
  if (!s) return <p className="state">Loading…</p>

  const me = (k: keyof Site['me'], v: string) => { setS({ ...s, me: { ...s.me, [k]: v } }); if (errs[k]) setErrs({ ...errs, [k]: '' }) }
  const list = <K extends 'studies' | 'achievements' | 'experience'>(k: K, v: Site[K]) => setS({ ...s, [k]: v })

  const pickPdf = async (files: FileList | null) => {
    if (!files?.length) return
    setBusy('Uploading resume…')
    try {
      const old = s.me.resume
      const url = await uploadResume(files[0])
      const next = { ...s, me: { ...s.me, resume: url } }
      await saveSite(next); setS(next); reloadSite()
      if (old.includes('/site-files/')) await removeFile(old).catch(() => {})
      say('Resume uploaded and live')
    } catch (e) { say((e as Error).message, true) }
    setBusy('')
  }
  const dropPdf = async () => {
    setBusy('Removing resume…')
    try {
      const old = s.me.resume, next = { ...s, me: { ...s.me, resume: '' } }
      await saveSite(next); setS(next); reloadSite()
      if (old.includes('/site-files/')) await removeFile(old).catch(() => {})
      say('Resume removed from the site')
    } catch (e) { say((e as Error).message, true) }
    setBusy('')
  }

  const save = async () => {
    const e: Record<string, string> = {}
    if (!okMail(s.me.email)) e.email = 'That email address looks wrong.'
    if (!okUrl(s.me.linkedin)) e.linkedin = 'Use a full link starting with https://'
    if (!okUrl(s.me.github)) e.github = 'Use a full link starting with https://'
    setErrs(e); if (Object.keys(e).length) return say('Fix the highlighted fields first.', true)
    const next: Site = {
      ...s,
      skills: skills.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const i = l.indexOf(':'); return i > 0 ? { group: l.slice(0, i).trim(), items: l.slice(i + 1).split(',').map(x => x.trim()).filter(Boolean) } : { group: l, items: [] } }),
      studies: s.studies.filter(x => x.place || x.what),
      achievements: s.achievements.filter(x => x.title),
      experience: s.experience.filter(x => x.role || x.org),
      about: { ...s.about, bio: s.about.bio.map(x => x.trim()).filter(Boolean) },
    }
    setBusy('Saving…')
    try { await saveSite(next); setS(next); reloadSite(); say('Saved. The site shows the new details now.') } catch (er) { say((er as Error).message, true) }
    setBusy('')
  }
  const err = (k: string) => errs[k] && <span className="err">{errs[k]}</span>
  const field = (k: keyof Site['me'], label: string, type = 'text', hint = '') => (
    <div className="f"><label htmlFor={`me-${k}`}>{label}</label><input id={`me-${k}`} type={type} value={s.me[k]} aria-invalid={!!errs[k] || undefined} onChange={e => me(k, e.target.value)} />{hint && <small>{hint}</small>}{err(k)}</div>
  )

  return (
    <>
      <div className="ad-bar"><h1>Profile & resume</h1><button className="btn solid" disabled={!!busy} onClick={save}>Save changes</button></div>
      <div className="form">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <section className="card"><h2>About you</h2>
            <div className="two">{field('role', 'Role', 'text', 'Shown under your name, e.g. Full-Stack Developer')}{field('study', 'Study line')}</div>
            {field('line', 'One-line summary')}
            <div className="f"><label htmlFor="bio1">Bio, first paragraph</label><textarea id="bio1" value={s.about.bio[0] ?? ''} onChange={e => setS({ ...s, about: { ...s.about, bio: [e.target.value, s.about.bio[1] ?? ''] } })} /></div>
            <div className="f"><label htmlFor="bio2">Bio, second paragraph</label><textarea id="bio2" value={s.about.bio[1] ?? ''} onChange={e => setS({ ...s, about: { ...s.about, bio: [s.about.bio[0] ?? '', e.target.value] } })} /></div>
          </section>

          <section className="card"><h2>Experience</h2>
            {s.experience.length === 0 && <p style={{ color: 'var(--dim)', fontSize: 14 }}>None yet. The section stays hidden on the site until you add one.</p>}
            {s.experience.map((x, i) => {
              const up = (k: 'role' | 'org' | 'when' | 'detail', v: string) => list('experience', s.experience.map((y, j) => (j === i ? { ...y, [k]: v } : y)))
              return (
                <div key={i} style={{ display: 'grid', gap: 10, paddingBottom: 14, borderBottom: '1px solid var(--line)' }}>
                  <div className="two">
                    <div className="f"><label htmlFor={`ex-r-${i}`}>Role</label><input id={`ex-r-${i}`} value={x.role} placeholder="Intern" onChange={e => up('role', e.target.value)} /></div>
                    <div className="f"><label htmlFor={`ex-o-${i}`}>Company</label><input id={`ex-o-${i}`} value={x.org} placeholder="Hindustan Aeronautics Limited (HAL)" onChange={e => up('org', e.target.value)} /></div>
                  </div>
                  <div className="f"><label htmlFor={`ex-w-${i}`}>When</label><input id={`ex-w-${i}`} value={x.when} placeholder="Jun 2026 · 1 month" onChange={e => up('when', e.target.value)} /></div>
                  <div className="f"><label htmlFor={`ex-d-${i}`}>What you did</label><textarea id={`ex-d-${i}`} value={x.detail} onChange={e => up('detail', e.target.value)} /></div>
                  <div className="row" style={{ display: 'flex', gap: 8 }}>
                    <button type="button" className="btn" disabled={!i} onClick={() => { const l = [...s.experience]; [l[i - 1], l[i]] = [l[i], l[i - 1]]; list('experience', l) }}>Move up</button>
                    <button type="button" className="btn" onClick={() => list('experience', s.experience.filter((_, j) => j !== i))}>Remove</button>
                  </div>
                </div>
              )
            })}
            <button type="button" className="btn" onClick={() => list('experience', [...s.experience, { role: '', org: '', when: '', detail: '' }])}>Add experience</button>
          </section>

          <section className="card"><h2>Studies</h2>
            {s.studies.map((x, i) => (
              <div className="two" key={i} style={{ alignItems: 'end' }}>
                <div className="f"><label htmlFor={`st-p-${i}`}>College</label><input id={`st-p-${i}`} value={x.place} onChange={e => list('studies', s.studies.map((y, j) => (j === i ? { ...y, place: e.target.value } : y)))} /></div>
                <div className="f"><label htmlFor={`st-w-${i}`}>Degree</label><input id={`st-w-${i}`} value={x.what} onChange={e => list('studies', s.studies.map((y, j) => (j === i ? { ...y, what: e.target.value } : y)))} /></div>
                <div className="f"><label htmlFor={`st-n-${i}`}>When</label><input id={`st-n-${i}`} value={x.when} onChange={e => list('studies', s.studies.map((y, j) => (j === i ? { ...y, when: e.target.value } : y)))} /></div>
                <button type="button" className="btn" onClick={() => list('studies', s.studies.filter((_, j) => j !== i))}>Remove</button>
              </div>))}
            <button type="button" className="btn" onClick={() => list('studies', [...s.studies, { place: '', what: '', when: '' }])}>Add a study</button>
          </section>

          <section className="card"><h2>Skills</h2>
            <div className="f"><label htmlFor="skills">Skill groups</label><textarea id="skills" rows={8} value={skills} onChange={e => setSkills(e.target.value)} /><small>One group per line, like "Backend: Node.js, Express, FastAPI".</small></div>
          </section>

          <section className="card"><h2>Achievements</h2>
            {s.achievements.length === 0 && <p style={{ color: 'var(--dim)', fontSize: 14 }}>None yet. The section stays hidden on the site until you add one.</p>}
            {s.achievements.map((x, i) => (
              <div key={i} style={{ display: 'grid', gap: 10, paddingBottom: 14, borderBottom: '1px solid var(--line)' }}>
                <div className="f"><label htmlFor={`ac-t-${i}`}>Title</label><input id={`ac-t-${i}`} value={x.title} onChange={e => list('achievements', s.achievements.map((y, j) => (j === i ? { ...y, title: e.target.value } : y)))} /></div>
                <div className="f"><label htmlFor={`ac-d-${i}`}>Details</label><textarea id={`ac-d-${i}`} value={x.detail} onChange={e => list('achievements', s.achievements.map((y, j) => (j === i ? { ...y, detail: e.target.value } : y)))} /></div>
                <button type="button" className="btn" onClick={() => list('achievements', s.achievements.filter((_, j) => j !== i))}>Remove</button>
              </div>))}
            <button type="button" className="btn" onClick={() => list('achievements', [...s.achievements, { title: '', detail: '' }])}>Add an achievement</button>
          </section>
        </div>

        <div className="side">
          <section className="card"><h2>Resume</h2>
            {s.me.resume ? <p style={{ fontSize: 14 }}><a href={s.me.resume} target="_blank" rel="noreferrer">Open the current resume</a></p>
              : <p style={{ color: 'var(--dim)', fontSize: 14 }}>No resume yet. The Resume buttons stay hidden until you upload one.</p>}
            <button type="button" className="btn solid" disabled={!!busy} onClick={() => pdfIn.current?.click()}>{s.me.resume ? 'Replace resume (PDF)' : 'Upload resume (PDF)'}</button>
            {s.me.resume && <button type="button" className="btn" disabled={!!busy} onClick={dropPdf}>Remove resume</button>}
            <input ref={pdfIn} type="file" accept="application/pdf" hidden onChange={e => { pickPdf(e.target.files); e.target.value = '' }} />
            <small style={{ color: 'var(--dim)' }}>PDF only, up to 10 MB. Uploading replaces the old file straight away.</small>
            {busy && <p role="status" style={{ fontSize: 14 }}>{busy}</p>}
          </section>
          <section className="card"><h2>Contact</h2>
            {field('email', 'Email', 'email')}
            {field('linkedin', 'LinkedIn URL', 'url')}
            {field('github', 'GitHub URL', 'url')}
            <small style={{ color: 'var(--dim)' }}>Leave a field empty to hide its button.</small>
          </section>
        </div>
      </div>
      {toast}
    </>
  )
}
