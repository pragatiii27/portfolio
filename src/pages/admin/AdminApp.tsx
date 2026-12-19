import { useEffect, useState } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../../lib/supabase'
import ProfileForm from './ProfileForm'
import Dashboard from './Dashboard'
import ProjectForm from './ProjectForm'
import './admin.css'

export default function AdminApp() {
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null)
  useEffect(() => {
    document.title = 'Admin | Portfolio'; document.body.classList.add('intro-done')
    if (!supabase) return setSession(null)
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])
  useEffect(() => {
    if (!supabase || !session) return setIsAdmin(null)
    supabase.rpc('is_admin').then(({ data, error }) => setIsAdmin(!error && data === true))
  }, [session])

  if (!supabase) return (
    <div className="gate"><div className="card">
      <h1>Connect Supabase first</h1>
      <p>The admin dashboard needs your Supabase project. Copy <code>.env.example</code> to <code>.env.local</code>, paste your project URL and anon key, then restart <code>npm run dev</code>. The README walks through every step.</p>
      <Link className="btn" to="/">Back to the site</Link>
    </div></div>
  )
  if (session === undefined) return <div className="gate"><p>Checking your sign-in…</p></div>
  if (!session) return <Login />
  if (isAdmin === null) return <div className="gate"><p>Checking access…</p></div>
  if (!isAdmin) return (
    <div className="gate"><div className="card">
      <h1>No admin access</h1>
      <p>You're signed in as {session.user.email}, but this account isn't on the admin list. Add its user ID to the <code>admins</code> table in Supabase (README, step 4).</p>
      <button className="btn" onClick={() => supabase!.auth.signOut()}>Log out</button>
    </div></div>
  )
  return (
    <div className="ad">
      <header className="ad-top">
        <b>PORTFOLIO ADMIN</b>
        <nav><Link className="btn" to="/admin">Projects</Link><Link className="btn" to="/admin/new">Add project</Link><Link className="btn" to="/admin/profile">Profile & resume</Link><a className="btn" href="/" target="_blank" rel="noreferrer">View site</a><button className="btn" onClick={() => supabase!.auth.signOut()}>Log out</button></nav>
      </header>
      <main className="ad-main">
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="new" element={<ProjectForm />} />
          <Route path="edit/:id" element={<ProjectForm />} />
          <Route path="profile" element={<ProfileForm />} />
        </Routes>
      </main>
    </div>
  )
}

function Login() {
  const [email, setEmail] = useState(''), [pw, setPw] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr('')
    if (!email || !pw) return setErr('Enter your email and password.')
    setBusy(true)
    const { error } = await supabase!.auth.signInWithPassword({ email, password: pw })
    setBusy(false)
    if (error) setErr(error.message === 'Invalid login credentials' ? 'That email and password don\'t match. Try again.' : error.message)
  }
  return (
    <div className="gate">
      <form className="card" onSubmit={submit} noValidate>
        <h1>Admin sign in</h1>
        <div className="f"><label htmlFor="em">Email</label><input id="em" type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} /></div>
        <div className="f"><label htmlFor="pw">Password</label><input id="pw" type="password" autoComplete="current-password" value={pw} onChange={e => setPw(e.target.value)} /></div>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn solid" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <Link to="/" style={{ color: 'var(--dim)', fontSize: 14 }}>Back to the site</Link>
      </form>
    </div>
  )
}
