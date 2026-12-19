import Page from './Page'
import { Card, useProjects } from '../components/Blocks'

export default function WorkPage() {
  const { list, err } = useProjects()
  return (
    <Page title="Work">
      <div className="wrap">
        <div className="page-head"><h1 className="big chrome">Work</h1><p>Full-stack apps I've designed and built, from a tender-and-budget system for Kumbh Mela works to a platform that tests LLM judges.</p></div>
        {err && <p className="state">Projects couldn't load: {err}</p>}
        {!list && !err && <p className="state">Loading projects…</p>}
        {list?.length === 0 && <p className="state">New projects are on the way.</p>}
        {list && <div className="grid">{list.map(p => <Card key={p.id} p={p} long />)}</div>}
      </div>
    </Page>
  )
}
