/**
 * All portfolio projects in one place.
 *
 * - The site shows these when Supabase isn't connected.
 * - `npm run seed:sql` turns this file into supabase/seed.sql, so the database starts with the same content.
 * - After Supabase is connected, edit projects in /admin instead.
 *
 * Only write what the code actually does. `my_contribution` stays empty until you fill it in yourself.
 */
import type { Project } from '../lib/types'

type Draft = Omit<Project, 'id' | 'published' | 'display_order' | 'my_contribution'> & { my_contribution?: string }

const shots = (slug: string, alts: string[]) => alts.map((alt, i) => ({ url: `/projects/${slug}/${i + 1}.webp`, alt }))

const PROJECTS: Draft[] = [
  {
    slug: 'judgetrust',
    title: 'JudgeTrust',
    category: 'AI platform',
    featured: true,
    accent_color: '#8FA8FF',
    tagline: 'Evaluate AI. Evaluate the evaluator.',
    description:
      'A local-first platform for testing LLMs and for checking whether the LLM "judge" that grades them can be trusted. Test cases run through a local model on Ollama, a second model grades every answer, and people label the same answers blind so the judge itself gets measured.',
    problem_statement:
      'Teams increasingly let one LLM grade another because it is fast and cheap. But nobody checks the grader: if the judge is too lenient or biased, every score built on it is wrong, and the numbers still look convincing.',
    solution:
      'JudgeTrust treats the judge as something to test. Humans label a sample of answers without seeing the judge\'s verdict, and the app reports agreement, false-pass rate, Cohen\'s kappa, calibration and bias, each with its sample size and a 95% interval. When there is not enough data, it says so instead of printing a confident number.',
    architecture: [
      { layer: 'Backend', detail: 'FastAPI with SQLAlchemy models and Alembic migrations on SQLite. Evaluation runs are split into two phases (all answers first, then all grading) so two models are not swapped in and out of memory on a CPU-only machine.' },
      { layer: 'Models', detail: 'Ollama serves both the model under test and the judge locally. No paid APIs; models are never downloaded automatically.' },
      { layer: 'Statistics', detail: 'Agreement and false-pass rates with 95% intervals, Cohen\'s kappa, confusion matrices, position and length bias tests, and McNemar\'s test for CI quality gates.' },
      { layer: 'Frontend', detail: 'React + TypeScript on Vite, with TanStack Query for server state, Zustand for UI state, Tailwind, Framer Motion and a React Three Fiber landing scene.' },
      { layer: 'Delivery', detail: 'Docker + Caddy for an HTTPS self-hosted setup, a zero-dependency CLI for CI, and a Vercel demo that serves a recorded snapshot of real runs.' },
    ],
    features: [
      'Evaluation runs graded by a judge model on criteria you choose',
      'Judge Reliability Lab: blind human labels, false-pass rate, kappa, calibration',
      'Bias tests: does the judge reward longer answers, or whichever comes first?',
      '24 reproducible security attacks (prompt injection, leaks, jailbreaks), plus garak and Promptfoo imports',
      'Head-to-head comparison of 2–4 models on the same cases',
      'CI quality gates through API tokens and a CLI',
      'Markdown, HTML and PDF reports, each with a limitations section',
    ],
    workflow: ['Pick a dataset and a local model', 'The model answers every test case', 'A judge model grades each answer', 'People label the same answers blind', 'Agreement and bias are measured, with intervals'],
    technologies: ['Python', 'FastAPI', 'SQLAlchemy', 'SQLite', 'React', 'TypeScript', 'Ollama', 'Docker'],
    thumbnail_url: '/projects/judgetrust.webp',
    screenshots: shots('judgetrust', ['Workspace overview', 'An evaluation run, every score shown with its interval', 'Security testing: reproducible prompt-injection and leak attacks']),
    github_url: 'https://github.com/pragatiii27/judgetrust',
    live_demo_url: 'https://judgetrust.vercel.app',
    deploy_note: 'The live demo shows recorded runs. The full app runs on your own machine because it needs a local Ollama server.',
  },
  {
    slug: 'stayiq',
    title: 'StayIQ',
    category: 'Full-stack',
    featured: true,
    accent_color: '#A99BEF',
    tagline: 'A hotel that listens, routes and remembers.',
    description:
      'A hotel operations platform built around a fictional eight-floor hotel, The Aurelia Grand. Guests raise requests from their phone, each request becomes a ticket for the right department with a target time, staff work through their own queue, and managers see response times and ratings the next morning.',
    problem_statement:
      'In most hotels, "the AC in 402 is leaking" becomes a phone call, a sticky note and a forgotten shift handover. Nobody can see how long fixes take, and the guest has no idea whether anyone is coming.',
    solution:
      'One record follows the request from guest to staff to manager. A rule-based classifier decides category, department and priority, with hard guardrails: safety words like smoke or gas always make a request urgent, and the department always follows the category. The concierge only answers from verified hotel facts and hands over to a person otherwise.',
    architecture: [
      { layer: 'Frontend', detail: 'Next.js 16 App Router with React 19 and TypeScript. Separate route groups for the public site, the guest app (/stay), the staff app (/ops) and the manager dashboard (/manage).' },
      { layer: '3D', detail: 'The hotel is drawn procedurally with Three.js and React Three Fiber: no 3D models or textures. Floors, windows and the rooftop pool come from the same floor data the database uses.' },
      { layer: 'Logic', detail: 'Request classifier and guardrails, role permissions, workflow states and evidence-backed insights live in plain TypeScript modules covered by Vitest unit tests.' },
      { layer: 'Database', detail: 'Supabase Postgres schema with row-level security, request RPCs, seed data and SQL tests, so a guest can never read team notes or another stay\'s requests even if the app has a bug.' },
      { layer: 'Demo mode', detail: 'The deployed version runs on a browser-side demo store that syncs between tabs, so anyone can sign in as a guest and a staff member side by side without an account.' },
    ],
    features: [
      'One-tap guest requests with live status: received, on the way, done',
      'Department queues sorted by urgency, accept to done in two taps',
      'Escalation, private team notes and phone-in requests for staff',
      'Manager KPIs: response time, resolution time, on-time rate, ratings, CSV export',
      'Insights that only appear when the numbers support them, with the numbers shown',
      'A scroll-driven 3D film of the hotel on the home page',
    ],
    workflow: ['Guest describes the problem', 'It is classified and routed to a department', 'The ticket appears in that team\'s queue', 'Staff accept, add notes and complete it', 'The guest rates it; the manager sees the metrics'],
    technologies: ['Next.js', 'React', 'TypeScript', 'Supabase', 'PostgreSQL', 'Three.js', 'Zod', 'Vitest'],
    thumbnail_url: '/projects/stayiq.webp',
    screenshots: shots('stayiq', ['Staff queue: only their department, sorted by urgency', 'Manager dashboard with evidence-backed insights', 'Guest app: home, one-tap requests, concierge', 'Floor map of live requests']),
    github_url: 'https://github.com/pragatiii27/StayIQ',
    live_demo_url: 'https://stay-iq-five.vercel.app',
    deploy_note: 'The live site runs in demo mode: pick a demo account on the sign-in page. Live Supabase sign-in and an LLM-backed concierge are not switched on yet.',
  },
  {
    slug: 'nmc-kumbh',
    title: 'NMC Kumbh 2027',
    category: 'Full-stack',
    featured: true,
    accent_color: '#C9CDD8',
    tagline: 'Tender, budget and project tracking for Kumbh Mela infrastructure.',
    description:
      'A management portal for the infrastructure work behind Nashik\'s Kumbh Mela 2027. Department admins draft tenders, run approved work as projects and record spending; a super admin reviews every tender and controls budgets. Every action is written to an audit log.',
    problem_statement:
      'Kumbh Mela preparation spans many departments, hundreds of tenders and large budgets. Tracked in spreadsheets and email, it is hard to see what is waiting for approval, which work is behind, or how much of a budget is really spent.',
    solution:
      'A single workflow from tender to project to bill: a tender moves through draft, submitted, under review, and approved, rejected or returned; approved tenders become projects with milestones and progress; expenditure is recorded against a project and verified before it counts against the department budget.',
    architecture: [
      { layer: 'API', detail: 'Express with helmet, CORS limited to the client URL, rate limiting on login, and Zod validation on every write. Routes are split by area: tenders, approvals, budgets, projects, expenditure, reports.' },
      { layer: 'Auth', detail: 'bcrypt password hashes and JWT access and refresh tokens. Two roles: a Super Admin sees everything; a Department Admin is scoped to their own department in every query.' },
      { layer: 'Database', detail: 'PostgreSQL through Prisma: 15 tables including tenders, approvals, budget allocations and revisions, projects, milestones, expenditures, notifications and audit logs.' },
      { layer: 'Frontend', detail: 'React + Vite with Tailwind, Framer Motion and Recharts dashboards; Axios with token handling and automatic sign-out on expiry.' },
      { layer: 'Hosting', detail: 'API and website on Render, with a hosted PostgreSQL database.' },
    ],
    features: [
      'Tender workflow: draft, submit, review, approve, reject or return with remarks',
      'Department-scoped access for Department Admins',
      'Budget allocations and revisions per department and financial year',
      'Projects with milestones and progress',
      'Expenditure records with Super Admin verification',
      'Audit log, notifications and CSV export',
    ],
    workflow: ['A department admin drafts a tender', 'It is submitted for review', 'The super admin approves, rejects or returns it', 'Approved work is tracked as a project', 'Bills are recorded, verified and reported'],
    technologies: ['React', 'Node.js', 'Express', 'PostgreSQL', 'Prisma', 'JWT', 'Zod', 'Recharts'],
    thumbnail_url: '/projects/nmc-kumbh.webp',
    screenshots: shots('nmc-kumbh', ['Tender register with workflow status', 'Super Admin approval centre', 'Department budgets and verified spend', 'Projects with execution progress']),
    github_url: 'https://github.com/pragatiii27/nmc-kumbh-management-system',
    live_demo_url: 'https://nmc-kumbh-management-system-1.onrender.com',
    deploy_note: 'Hosted on Render\'s free plan, so the first visit can take about a minute while the server wakes up. Signing in needs an account. Screenshots use demo data.',
  },
  {
    slug: 'kal-se-pakka',
    title: 'Kal Se Pakka',
    category: 'Full-stack',
    featured: false,
    accent_color: '#B7A8C9',
    tagline: 'A task manager that uses a max heap to beat procrastination.',
    description:
      'A task and deadline tracker for students, built as a data-structures project. It ranks every task by urgency, importance and effort, recommends the single most important one with the reason, and logs every postponement so delay habits become visible.',
    problem_statement:
      'Students juggle overlapping deadlines, and ordinary to-do lists treat every task the same. Choosing what to do next takes effort, and pushing a deadline back costs nothing, so it keeps happening.',
    solution:
      'Each task gets a priority score: 50% urgency, 30% importance and 20% effort, normalised to 0–100. Tasks live in a custom max heap, so the top task is always available in O(1) and updates cost O(log n). Postponing asks for a reason and is recorded, and a procrastination score summarises the pattern.',
    architecture: [
      { layer: 'DSA core', detail: 'A hand-written MaxHeap (insert, extractMax, peek, heapifyUp/Down, updatePriority, remove) kept in sync with a JavaScript Map for O(1) lookups by task id. Covered by a 91-case test script.' },
      { layer: 'Frontend', detail: 'React 18 + Vite and Tailwind, with Context API for state, card and table task views, search and filters, and Recharts for analytics.' },
      { layer: 'Data', detail: 'Supabase for sign-in and cloud storage, or an Instant Demo mode that stores everything in the browser so the app works without an account.' },
    ],
    features: [
      'Priority score from urgency, importance and effort',
      'Next recommended task taken from the top of the max heap, with the reason',
      'Postponement log with reasons, and a procrastination score',
      'Analytics: completion, workload by category, weekly throughput',
      'Task history with restore',
      'Instant demo mode, no sign-up needed',
    ],
    workflow: ['Add a task with a deadline, importance and effort', 'Its priority score is calculated', 'The max heap keeps the most critical task on top', 'The dashboard recommends it and says why', 'Any postponement is logged with a reason'],
    technologies: ['React', 'JavaScript', 'Vite', 'Tailwind CSS', 'Supabase', 'Recharts'],
    thumbnail_url: '/projects/kal-se-pakka.webp',
    screenshots: shots('kal-se-pakka', ['Dashboard: the next task comes from the top of the max heap', 'Adding a task shows its priority score live', 'Procrastination score and charts', 'History and postponement log']),
    github_url: 'https://github.com/pragatiii27/kal-se-pakka',
    live_demo_url: 'https://kal-se-pakka-ashen.vercel.app',
    deploy_note: 'Use "Instant Demo Access" to try it without an account; demo data stays in your browser.',
  },
  {
    slug: 'krishisaathi',
    title: 'KrishiSaathi',
    category: 'AI platform',
    featured: false,
    accent_color: '#86C9BB',
    tagline: 'Crop advice for farmers in English, Hindi and Marathi.',
    description:
      'A web app that helps a farmer decide what to grow next. The farmer enters their location, a soil test (pH, nitrogen, phosphorus, potassium), farm size and previous crops; the app checks the local weather and returns three crop suggestions with a suitability score and plain-language advice.',
    problem_statement:
      'Choosing a crop depends on soil, season and weather, but expert advice is hard to reach, and most digital tools are in English only.',
    solution:
      'Two signals are combined: a rule-based suitability score calculated from the soil values, and GPT-4o, which receives the farm details and weather and returns three crops plus advice written in English, Hindi and Marathi. A chat assistant handles follow-up questions.',
    architecture: [
      { layer: 'Frontend', detail: 'React + TypeScript on Vite with Tailwind, shadcn/ui and TanStack Query; a translation layer for English, Hindi and Marathi.' },
      { layer: 'API', detail: 'Express routes for recommendations, chat and weather, with request bodies validated by Zod schemas shared between client and server.' },
      { layer: 'AI', detail: 'OpenAI GPT-4o with JSON responses for structured crop suggestions and trilingual advice; the rule-based score is merged into each suggestion.' },
      { layer: 'Data', detail: 'OpenWeatherMap for current weather and forecast. Farm data and chats are kept in memory; a Drizzle schema for Postgres is ready but not wired in.' },
    ],
    features: [
      'Three crop suggestions per farm, each with a suitability score',
      'Advice in English, Hindi and Marathi',
      'Weather for the farmer\'s district',
      'Farming chat assistant',
      'Guides and farm resource pages',
    ],
    workflow: ['The farmer enters location, soil values and farm details', 'Weather is fetched for that district', 'Soil values are scored per crop', 'GPT-4o suggests three crops with advice', 'Follow-up questions go to the chat'],
    technologies: ['React', 'TypeScript', 'Express', 'Zod', 'OpenAI API', 'OpenWeatherMap'],
    thumbnail_url: '/projects/krishisaathi.webp',
    screenshots: shots('krishisaathi', ['Farm details: location, soil test values, previous crops', 'Farming assistant', 'The same app in Hindi']),
    github_url: 'https://github.com/pragatiii27/KrishiSaathi',
    live_demo_url: 'https://krishisaathi-jbro.onrender.com',
    deploy_note: 'Hosted on Render\'s free plan, so the first visit can take about a minute. The live site currently has no OpenAI or weather API key set, so it shows built-in fallback answers instead of live AI advice and weather.',
  },
  {
    slug: 'leet2git',
    title: 'Leet2Git',
    category: 'Developer tool',
    featured: false,
    accent_color: '#9FB4FF',
    tagline: 'Pushes every accepted LeetCode solution to GitHub, automatically.',
    description:
      'A Chrome extension that keeps a GitHub repository in sync with LeetCode practice. When a submission is accepted, the code is committed to the chosen repository, named by problem number and title. My own LeetCode repository is filled by it.',
    problem_statement:
      'Keeping solutions on GitHub meant copying each one by hand, and the existing extensions that automate it were unreliable or no longer maintained.',
    solution:
      'Instead of scraping the page, the extension listens to LeetCode\'s own network responses. As soon as a submission comes back "Accepted", it gathers the code, language and problem details and commits the file through the GitHub API, updating it if the problem was solved before.',
    architecture: [
      { layer: 'Content scripts', detail: 'A script in the page\'s main world wraps fetch to watch the submission-check and GraphQL responses; a second script in the isolated world passes accepted results to the extension.' },
      { layer: 'Service worker', detail: 'Manifest V3 background worker that fetches problem metadata from LeetCode\'s GraphQL API, maps the language to a file extension and builds names like 15_3Sum.py.' },
      { layer: 'GitHub', detail: 'Uses the GitHub Contents API: reads the existing file\'s SHA so re-solves update rather than duplicate, and encodes content as UTF-8-safe base64.' },
      { layer: 'Popup', detail: 'One-time setup (token, owner, repository) and stats kept in chrome.storage: total solved, Easy/Medium/Hard and recent submissions.' },
    ],
    features: [
      'Automatic commit of every accepted solution',
      'Clean file names: number_Problem_Name.ext',
      'Re-solving updates the existing file',
      '15 languages mapped to the right extension',
      'Solved counts by difficulty and recent submissions in the popup',
    ],
    workflow: ['Solve a problem on LeetCode', 'The extension sees the "Accepted" response', 'Problem details are fetched', 'The code is committed to your repository', 'The popup updates your stats'],
    technologies: ['JavaScript', 'Chrome Extension (Manifest V3)', 'GitHub REST API', 'LeetCode GraphQL'],
    thumbnail_url: null,
    screenshots: shots('leet2git', ['One-time setup in the extension popup']),
    github_url: 'https://github.com/pragatiii27/Leet2Git',
    live_demo_url: null,
    deploy_note: 'A Chrome extension, so there is no website to host. Install it from GitHub with "Load unpacked"; the README shows how.',
  },
  {
    slug: 'luna',
    title: 'Luna',
    category: 'Full-stack',
    featured: false,
    accent_color: '#A9C6E8',
    tagline: 'A little plan. A lighter mind.',
    description:
      'A calm, local-first journal and planner for the thoughts that arrive before you know what to do with them. Type a thought and press Enter; later, turn it into a task for today, schedule it, keep it as a note or mark it done.',
    problem_statement:
      'Most planners ask for a date, a category and a priority before you can write anything down, so quick thoughts get lost or the planner gets abandoned.',
    solution:
      'Capture first, decide later. A thought needs no metadata; one record then moves between the thought dump, Today, the planner and All tasks, so the same item is never duplicated.',
    architecture: [
      { layer: 'Frontend', detail: 'React + Vite with a translucent journal UI over a landscape; no WebGL needed.' },
      { layer: 'Data model', detail: 'One shared model module for thoughts, tasks, projects, goals, notes and habits, with unit tests. Everything is stored locally in the browser.' },
      { layer: 'Backup', detail: 'JSON export and import, and a "recently deleted" area that restores records with their original ids and links.' },
    ],
    features: [
      'Quick capture with no required date or category',
      'Today view, day planner and up to three daily priorities',
      'Focus mode with an optional 25-minute timer',
      'Planner with year, month, week and day views',
      'Projects, goals, notes, habit trackers and a weekly review',
    ],
    workflow: ['Capture a thought', 'Decide later: today, schedule, note or done', 'Plan the day around three priorities', 'Focus on one task', 'Review the week'],
    technologies: ['React', 'Vite', 'JavaScript'],
    thumbnail_url: '/projects/luna.webp',
    screenshots: shots('luna', ['Journal and today view', 'Focus mode']),
    github_url: 'https://github.com/pragatiii27/Luna',
    live_demo_url: 'https://luna-mypersonalspace.vercel.app',
    deploy_note: '',
  },
]

export const SEED: Project[] = PROJECTS.map((p, i) => ({
  my_contribution: '',
  ...p,
  id: `seed-${i + 1}`,
  published: true,
  display_order: i + 1,
}))
