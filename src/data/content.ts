// Everything here is plain text you can edit. Replace the placeholder
// contact details with your real ones.
export const ME = {
  name: 'Pragati Deepak Suryawanshi',
  short: 'Pragati Suryawanshi',
  role: 'Aspiring AI/ML Engineer',
  study: 'Computer Engineering Student',
  line: 'Building intelligent systems and meaningful digital experiences.',
  email: 'your.email@example.com',
  github: 'https://github.com/pragatiii27',
  linkedin: 'https://www.linkedin.com/in/your-profile',
  resume: '/resume.pdf',
  avatar: '/avatar.webp',
}

export const ABOUT = {
  bio: [
    "I'm a third-year Computer Engineering student working towards a career as an AI/ML engineer.",
    'I like building the whole thing: the model, the API around it, and the screen people actually use. My projects mix machine learning with solid software engineering, from computer vision on a Raspberry Pi to LLM assistants inside full-stack apps.',
  ],
  facts: [
    ['Studying', 'B.Tech Computer Engineering'],
    ['Graduating', '2028'],
    ['Aiming for', 'AI/ML Engineer'],
    ['Interests', 'Computer vision, generative AI and LLM apps, intelligent automation, database systems'],
  ] as [string, string][],
}

// Your studies. Replace the college name.
export const STUDIES = [
  { place: 'Your college name', what: 'B.Tech in Computer Engineering', when: 'Third year, graduating 2028' },
]

// Add hackathons, awards or certifications here. Leave empty to hide the section.
export const ACHIEVEMENTS: { title: string; detail: string }[] = []

export const SKILLS: { group: string; items: string[] }[] = [
  { group: 'AI and machine learning', items: ['TensorFlow', 'Keras', 'OpenCV', 'LLM APIs', 'Computer vision', 'Generative AI'] },
  { group: 'Full-stack development', items: ['React', 'Node.js', 'Flask', 'REST APIs'] },
  { group: 'Programming languages', items: ['Python', 'JavaScript', 'SQL'] },
  { group: 'Databases', items: ['PostgreSQL', 'Supabase'] },
  { group: 'Tools and technologies', items: ['Raspberry Pi', 'IoT sensors', 'PIR sensors'] },
]
