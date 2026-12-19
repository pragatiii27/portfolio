// Everything here is plain text you can edit.
// Leave a contact field empty ('') to hide its button. Never put a placeholder link here.
export const ME = {
  name: 'Pragati Deepak Suryawanshi',
  short: 'Pragati Suryawanshi',
  role: 'Full-Stack Developer',
  study: 'Computer Engineering Student',
  line: 'Full-stack apps with real databases, real users in mind, and AI where it helps.',
  email: 'pragatisuryawanshi2707@gmail.com',
  github: 'https://github.com/pragatiii27',
  linkedin: 'https://www.linkedin.com/in/pragatii27',
  resume: '', // e.g. '/resume.pdf' after you put the file in public/
  avatar: '/avatar.webp',
}

export const ABOUT = {
  bio: [
    "I'm a full-stack developer and third-year Computer Engineering student, with a strong interest in AI/ML.",
    'I like building the whole thing: the interface people use, the API behind it, the database underneath, and the AI parts when they genuinely help. My projects range from a tender-and-budget system for Kumbh Mela works to a platform that checks whether LLM judges can be trusted.',
  ],
  facts: [
    ['Studying', 'B.Tech Computer Engineering'],
    ['Graduating', '2028'],
    ['Focus', 'Full-stack development, with AI/ML'],
    ['Interests', 'LLM evaluation, computer vision, 3D on the web, database design'],
  ] as [string, string][],
}

// Your studies. Add your college name to `place` (it stays hidden while empty).
export const STUDIES = [
  { place: 'K. K. Wagh Institute of Engineering Education and Research', what: 'B.Tech in Computer Engineering', when: 'Third year, graduating 2028' },
]

// Add hackathons, awards or certifications here. Leave empty to hide the section.
export const ACHIEVEMENTS: { title: string; detail: string }[] = []

export const EXPERIENCE: { role: string; org: string; when: string; detail: string }[] = [
  { role: 'Intern', org: 'Hindustan Aeronautics Limited (HAL)', when: '1 month', detail: 'Internship project: Study of IFS ERP.' },
]

export const SKILLS: { group: string; items: string[] }[] = [
  { group: 'Frontend', items: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Vite', 'React Router', 'Three.js / React Three Fiber', 'GSAP', 'Framer Motion', 'Recharts'] },
  { group: 'Backend', items: ['Node.js', 'Express', 'FastAPI', 'Flask', 'Prisma', 'REST APIs', 'JWT auth', 'Zod'] },
  { group: 'Databases', items: ['PostgreSQL', 'Supabase', 'SQLAlchemy', 'Row Level Security', 'SQL'] },
  { group: 'AI and machine learning', items: ['LLM evaluation', 'Ollama', 'OpenAI API', 'TensorFlow', 'Keras', 'MobileNetV2 transfer learning', 'OpenCV'] },
  { group: 'Languages', items: ['TypeScript', 'JavaScript', 'Python', 'Java', 'SQL'] },
  { group: 'Core CS', items: ['Data structures (heaps, graphs)', 'Algorithms', 'DBMS', 'OOP'] },
  { group: 'Tools and platforms', items: ['Git', 'GitHub', 'Vercel', 'Render', 'Docker', 'Vitest', 'Chrome Extensions (MV3)', 'Raspberry Pi'] },
  { group: 'Soft skills', items: ['Communication', 'Teamwork', 'Problem solving', 'Presenting ideas', 'Writing clear documentation'] },
]
