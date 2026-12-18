import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ProjectArt from '../../components/ProjectArt'
import { deleteProject, listAll, patchProject, reorder } from '../../lib/projects'
import type { Project } from '../../lib/types'
import { Confirm, useToast } from './ui'

export default function Dashboard() {
  const [list, setList] = useState<Project[] | null>(null)
  const [show, setShow] = useState<'all' | 'live' | 'draft'>('all')
  const [del, setDel] = useState<Project | null>(null)
  const [toast, say] = useToast()
  const load = () => listAll().then(setList).catch(e => say(e.message, true))
  useEffect(() => { load() }, [])

  const toggle = async (p: Project, key: 'published' | 'featured') => {
    const v = !p[key]; setList(l => l!.map(x => (x.id === p.id ? { ...x, [key]: v } : x)))
    try { await patchProject(p.id, { [key]: v }); say(key === 'published' ? (v ? `${p.title} is live` : `${p.title} is hidden from the site`) : v ? `${p.title} is featured` : `${p.title} is no longer featured`) }
    catch (e) { say((e as Error).message, true); load() }
  }
  const move = async (i: number, d: number) => {
    const l = [...list!]; const [x] = l.splice(i, 1); l.splice(i + d, 0, x); setList(l)
    try { await reorder(l.map(p => p.id)); say('Order saved') } catch (e) { say((e as Error).message, true); load() }
  }
  const remove = async () => {
    const p = del!; setDel(null)
    try { await deleteProject(p); setList(l => l!.filter(x => x.id !== p.id)); say(`${p.title} deleted`) } catch (e) { say((e as Error).message, true) }
  }

  if (!list) return <p className="state">Loading projects…</p>
  const live = list.filter(p => p.published).length
  const rows = list.map((p, i) => ({ p, i })).filter(({ p }) => show === 'all' || (show === 'live' ? p.published : !p.published))
  return (
    <>
      <div className="ad-bar"><h1>Projects</h1><Link className="btn solid" to="/admin/new">Add project</Link></div>
      <div className="stats"><div><b>{list.length}</b><span>Total</span></div><div><b>{live}</b><span>Live on site</span></div><div><b>{list.length - live}</b><span>Drafts</span></div><div><b>{list.filter(p => p.featured).length}</b><span>Featured</span></div></div>
      <div className="ad-bar">
        <div className="seg" role="group" aria-label="Show">{([['all', 'All'], ['live', 'Live'], ['draft', 'Drafts']] as const).map(([k, l]) => <button key={k} aria-pressed={show === k} onClick={() => setShow(k)}>{l}</button>)}</div>
        <small style={{ color: 'var(--dim)' }}>Use the arrows to change the order on the site.</small>
      </div>
      {list.length === 0 ? (
        <div className="card"><h2>Add your first project</h2><p style={{ color: 'var(--dim)' }}>Projects you add here show up on your site as soon as you publish them.</p><Link className="btn solid" to="/admin/new" style={{ alignSelf: 'flex-start' }}>Add project</Link></div>
      ) : (
        <table className="tbl">
          <thead><tr><th style={{ width: 52 }}>Order</th><th>Project</th><th>Live</th><th>Featured</th><th><span className="sr" style={{ position: 'absolute', clip: 'rect(0 0 0 0)' }}>Actions</span></th></tr></thead>
          <tbody>
            {rows.map(({ p, i }) => (
              <tr key={p.id}>
                <td className="mvc"><div className="mv"><button aria-label={`Move ${p.title} up`} disabled={i === 0 || show !== 'all'} onClick={() => move(i, -1)}>▲</button><button aria-label={`Move ${p.title} down`} disabled={i === list.length - 1 || show !== 'all'} onClick={() => move(i, 1)}>▼</button></div></td>
                <td className="t-cell"><div className="t"><ProjectArt p={p} /><div><b>{p.title}</b><small>/{p.slug} · {p.category}</small></div></div></td>
                <td><label className="sw"><input type="checkbox" checked={p.published} onChange={() => toggle(p, 'published')} />{p.published ? 'Live' : 'Draft'}</label></td>
                <td><label className="sw"><input type="checkbox" checked={p.featured} onChange={() => toggle(p, 'featured')} />{p.featured ? 'Yes' : 'No'}</label></td>
                <td><div className="acts"><Link className="btn" to={`/admin/edit/${p.id}`}>Edit</Link>{p.published && <a className="btn" href={`/projects/${p.slug}`} target="_blank" rel="noreferrer">View</a>}<button className="btn danger" onClick={() => setDel(p)}>Delete</button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <Confirm open={!!del} title={`Delete ${del?.title ?? ''}?`} body="This removes the project and its images for good. To hide it instead, switch Live off." action="Delete project" onYes={remove} onNo={() => setDel(null)} />
      {toast}
    </>
  )
}
