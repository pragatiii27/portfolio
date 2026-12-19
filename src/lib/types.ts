export type Screenshot = { url: string; alt: string }

/** One layer of the technical write-up, e.g. { layer: 'API', detail: 'Express with…' } */
export type ArchPart = { layer: string; detail: string }

export type Project = {
  id: string
  title: string
  slug: string
  tagline: string
  description: string
  problem_statement: string
  solution: string
  architecture: ArchPart[]
  features: string[]
  workflow: string[]
  technologies: string[]
  category: string
  thumbnail_url: string | null
  /** Short muted loop shown on the card and the project page (MP4 or WebM). */
  video_url: string | null
  screenshots: Screenshot[]
  github_url: string | null
  live_demo_url: string | null
  /** Shown next to the links: why there is no live demo, or what to expect from it. */
  deploy_note: string
  accent_color: string
  featured: boolean
  published: boolean
  display_order: number
  created_at?: string
  updated_at?: string
}

export const CATEGORIES = ['AI platform', 'Machine learning', 'Computer vision', 'Full-stack', 'Developer tool', 'IoT', 'Other'] as const
