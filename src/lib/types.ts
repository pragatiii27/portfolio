export type Screenshot = { url: string; alt: string }

export type Project = {
  id: string
  title: string
  slug: string
  tagline: string
  description: string
  problem_statement: string
  my_contribution: string
  features: string[]
  workflow: string[]
  technologies: string[]
  category: string
  thumbnail_url: string | null
  screenshots: Screenshot[]
  github_url: string | null
  live_demo_url: string | null
  accent_color: string
  featured: boolean
  published: boolean
  display_order: number
  created_at?: string
  updated_at?: string
}

export const CATEGORIES = ['AI platform', 'Machine learning', 'Computer vision', 'Full-stack', 'Developer tool', 'IoT', 'Other'] as const
