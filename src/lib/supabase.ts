import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

// Only the public anon key lives in the browser. Row Level Security in the
// database decides what each visitor can read or change.
export const supabase: SupabaseClient | null = url && key && !url.includes('your-project') ? createClient(url, key) : null
export const BUCKET = 'project-media'
