import { supabase, BUCKET } from './supabase'
import { SEED } from '../data/seed'
import type { Project } from './types'

const norm = (p: Project): Project => ({ ...p, features: p.features ?? [], workflow: p.workflow ?? [], technologies: p.technologies ?? [], screenshots: p.screenshots ?? [], architecture: p.architecture ?? [], solution: p.solution ?? '', deploy_note: p.deploy_note ?? '', video_url: p.video_url ?? null })

/** Published projects for the public site, in display order. */
export async function listPublished(): Promise<Project[]> {
  if (!supabase) return SEED
  const { data, error } = await supabase.from('projects').select('*').eq('published', true).order('display_order')
  if (error) throw error
  return (data as Project[]).map(norm)
}

export async function getPublished(slug: string): Promise<Project | null> {
  if (!supabase) return SEED.find(p => p.slug === slug) ?? null
  const { data, error } = await supabase.from('projects').select('*').eq('slug', slug).eq('published', true).maybeSingle()
  if (error) throw error
  return data ? norm(data as Project) : null
}

// ---------- admin (the database refuses these unless you are the admin)
function need() { if (!supabase) throw new Error('Supabase is not connected. Add your keys to .env.local.'); return supabase }

export async function listAll(): Promise<Project[]> {
  const { data, error } = await need().from('projects').select('*').order('display_order')
  if (error) throw error
  return (data as Project[]).map(norm)
}

export async function getById(id: string): Promise<Project | null> {
  const { data, error } = await need().from('projects').select('*').eq('id', id).maybeSingle()
  if (error) throw error
  return data ? norm(data as Project) : null
}

type Draft = Omit<Project, 'id' | 'created_at' | 'updated_at'>

export async function saveProject(id: string | null, p: Draft): Promise<Project> {
  const db = need()
  const q = id ? db.from('projects').update(p).eq('id', id) : db.from('projects').insert(p)
  const { data, error } = await q.select().single()
  if (error) throw new Error(error.code === '23505' ? 'That slug is already used by another project.' : error.message)
  return norm(data as Project)
}

export async function patchProject(id: string, p: Partial<Project>) {
  const { error } = await need().from('projects').update(p).eq('id', id)
  if (error) throw error
}

export async function deleteProject(p: Project) {
  const db = need()
  const paths = [p.thumbnail_url, p.video_url, ...p.screenshots.map(s => s.url)].map(u => u && u.split(`/${BUCKET}/`)[1]).filter(Boolean) as string[]
  if (paths.length) await db.storage.from(BUCKET).remove(paths)
  const { error } = await db.from('projects').delete().eq('id', p.id)
  if (error) throw error
}

export async function reorder(ids: string[]) {
  const db = need()
  const res = await Promise.all(ids.map((id, i) => db.from('projects').update({ display_order: i + 1 }).eq('id', id)))
  const bad = res.find(r => r.error)
  if (bad?.error) throw bad.error
}

export const VIDEO_TYPES = ['video/mp4', 'video/webm']
export const MAX_VIDEO = 25 * 1024 * 1024
export async function uploadVideo(file: File, slug: string): Promise<string> {
  if (!VIDEO_TYPES.includes(file.type)) throw new Error(`${file.name} is not an MP4 or WebM video.`)
  if (file.size > MAX_VIDEO) throw new Error(`${file.name} is over 25 MB. Trim it to about 10 seconds or export at 720p.`)
  const path = `${slug || 'project'}/${crypto.randomUUID()}.${file.type === 'video/webm' ? 'webm' : 'mp4'}`
  const db = need()
  const { error } = await db.storage.from(BUCKET).upload(path, file, { contentType: file.type })
  if (error) throw error
  return db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const MAX_IMAGE = 5 * 1024 * 1024

/** Shrinks an image to at most 1800px wide WebP in the browser, then uploads it. */
export async function uploadImage(file: File, slug: string): Promise<string> {
  if (!IMAGE_TYPES.includes(file.type)) throw new Error(`${file.name} is not a JPG, PNG or WebP image.`)
  if (file.size > MAX_IMAGE * 4) throw new Error(`${file.name} is over 20 MB.`)
  const bmp = await createImageBitmap(file)
  const k = Math.min(1, 1800 / bmp.width), c = document.createElement('canvas')
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k)
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
  const blob: Blob = await new Promise((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error('Could not read the image.'))), 'image/webp', 0.86))
  if (blob.size > MAX_IMAGE) throw new Error(`${file.name} is still over 5 MB after resizing.`)
  const path = `${slug || 'project'}/${crypto.randomUUID()}.webp`
  const db = need()
  const { error } = await db.storage.from(BUCKET).upload(path, blob, { contentType: 'image/webp' })
  if (error) throw error
  return db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}
