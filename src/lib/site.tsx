import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { ABOUT, ACHIEVEMENTS, EXPERIENCE, ME, SKILLS, STUDIES } from '../data/content'
import { supabase } from './supabase'

/** Everything on the site that isn't a project. Defaults come from src/data/content.ts;
 *  once Supabase is connected, /admin/profile can override any part of it. */
export type Site = {
  me: typeof ME
  about: { bio: string[]; facts: [string, string][] }
  studies: { place: string; what: string; when: string }[]
  achievements: { title: string; detail: string }[]
  experience: { role: string; org: string; when: string; detail: string }[]
  skills: { group: string; items: string[] }[]
}

export const DEFAULT_SITE: Site = { me: ME, about: ABOUT, studies: STUDIES, achievements: ACHIEVEMENTS, experience: EXPERIENCE, skills: SKILLS }

const merge = (d: Partial<Site> | null | undefined): Site => ({
  me: { ...DEFAULT_SITE.me, ...(d?.me ?? {}) },
  about: { ...DEFAULT_SITE.about, ...(d?.about ?? {}) },
  studies: d?.studies ?? DEFAULT_SITE.studies,
  achievements: d?.achievements ?? DEFAULT_SITE.achievements,
  experience: d?.experience ?? DEFAULT_SITE.experience,
  skills: d?.skills ?? DEFAULT_SITE.skills,
})

const Ctx = createContext<{ site: Site; reload: () => void }>({ site: DEFAULT_SITE, reload: () => {} })

export function SiteProvider({ children }: { children: ReactNode }) {
  const [site, setSite] = useState<Site>(DEFAULT_SITE)
  const load = () => {
    if (!supabase) return
    supabase.from('site_content').select('data').eq('id', 1).maybeSingle()
      .then(({ data }) => { if (data?.data) setSite(merge(data.data as Partial<Site>)) }, () => {})
  }
  useEffect(load, [])
  return <Ctx.Provider value={{ site, reload: load }}>{children}</Ctx.Provider>
}

export const useSite = () => useContext(Ctx).site
export const useReloadSite = () => useContext(Ctx).reload

// ---------- admin
function need() { if (!supabase) throw new Error('Supabase is not connected.'); return supabase }

export async function loadSite(): Promise<Site> {
  const { data, error } = await need().from('site_content').select('data').eq('id', 1).maybeSingle()
  if (error) throw error
  return merge(data?.data as Partial<Site>)
}

export async function saveSite(s: Site) {
  const { error } = await need().from('site_content').upsert({ id: 1, data: s, updated_at: new Date().toISOString() })
  if (error) throw error
}

export async function uploadResume(file: File): Promise<string> {
  if (file.type !== 'application/pdf') throw new Error('The resume must be a PDF.')
  if (file.size > 10 * 1024 * 1024) throw new Error('The PDF is over 10 MB.')
  const db = need(), path = `resume/${Date.now()}.pdf`
  const { error } = await db.storage.from('site-files').upload(path, file, { contentType: 'application/pdf' })
  if (error) throw error
  return db.storage.from('site-files').getPublicUrl(path).data.publicUrl
}

export async function removeFile(url: string) {
  const path = url.split('/site-files/')[1]
  if (path) await need().storage.from('site-files').remove([path])
}
