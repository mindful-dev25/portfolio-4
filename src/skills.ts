/** The skill city: six towers, one block per skill. Every proof comes from the resume. */

export interface Skill {
  name: string
  /** One real result. Leave out when the resume doesn't have one: the block then makes no claim. */
  proof?: string
  where?: string
}

export interface Tower {
  group: string
  result: string
  where: string
  skills: Skill[]
}

const SITE = 'This site'

export const towers: Tower[] = [
  {
    group: 'AI',
    result: 'Agents cut line sheet prep from 3 hours to 15 minutes.',
    where: 'Surefront',
    skills: [
      { name: 'Claude', proof: 'Runs the agents that draft a buyer line sheet in 15 minutes instead of 3 hours.', where: 'Surefront' },
      { name: 'LangGraph', proof: 'Coordinates agents that pick the assortment, write the copy and check the pricing.', where: 'Surefront' },
      { name: 'RAG', proof: 'Searches only one brand’s catalog, pricing and images, so data never crosses over.', where: 'Surefront' },
      { name: 'MCP', proof: 'Gives agents live, permission-checked catalog, pricing and inventory data.', where: 'Surefront' },
      { name: 'LangSmith', proof: 'Tracing every run, with a 200-case eval suite, cut manual edits from 14 to 3 per sheet.', where: 'Surefront' },
      { name: 'Model routing', proof: 'Sending simple copy to a fast model and pricing to a stronger one cut LLM spend by 43%.', where: 'Surefront' },
    ],
  },
  {
    group: 'Backend',
    result: 'Took a booking and payments platform from zero to 15 live hotels.',
    where: 'Selfbook',
    skills: [
      { name: 'C#', proof: 'Built a hotel booking and payments platform from the ground up.', where: 'Selfbook' },
      { name: 'ASP.NET Core Web API', proof: 'APIs that keep each enterprise customer’s assets separate.', where: 'Acceliot' },
      { name: '.NET 8', proof: 'Carried the asset-tracking APIs from .NET 6 through .NET 8.', where: 'Acceliot' },
      { name: 'EF Core', proof: 'Per-hotel settings, rates and branding cut onboarding from 5 days to 4 hours.', where: 'Selfbook' },
      { name: 'Python', proof: 'Wrote the MCP servers that feed the agents live data.', where: 'Surefront' },
      { name: 'Django', proof: 'Live data for the agents, in place of nightly exports.', where: 'Surefront' },
      { name: 'Django REST Framework', proof: 'The APIs beneath the catalog, pricing and inventory servers.', where: 'Surefront' },
    ],
  },
  {
    group: 'Web',
    result: 'Cut guest checkout from 6 screens to 1.',
    where: 'Selfbook',
    skills: [
      { name: 'TypeScript', proof: 'A booking widget that hotels add with a single script tag.', where: 'Selfbook' },
      { name: 'JavaScript', proof: 'A starter kit that cut new-app setup from 2 weeks to 2 days.', where: 'Atomic Jolt' },
      { name: 'React 19', proof: 'React at three companies, from university tools to the line sheet editor. This site runs on 19.', where: 'Atomic Jolt, Selfbook, Surefront' },
      { name: 'MUI', proof: 'The editor where reps review what the agents drafted.', where: 'Surefront' },
      { name: 'Vite', proof: 'Builds the page you’re looking at.', where: SITE },
      { name: 'TanStack Query' },
      { name: 'Redux', proof: 'Part of the one-click checkout that replaced 6 screens.', where: 'Selfbook' },
    ],
  },
  {
    group: 'Mobile',
    result: 'Cut app cold start from 4.2 to 2.5 seconds.',
    where: 'Acceliot',
    skills: [
      { name: '.NET MAUI', proof: 'Migrated five months before support ended, and cut cold start from 4.2 to 2.5 seconds.', where: 'Acceliot' },
      { name: 'Xamarin.Forms', proof: 'Shipped an RFID field app for iOS and Android from scratch.', where: 'Acceliot' },
      { name: 'XAML', proof: 'Part of a rewrite that took weekly crashes from about 40 to under 5.', where: 'Acceliot' },
      { name: 'MVVM' },
      { name: 'App Store Connect', proof: 'Owned every iOS release.', where: 'Acceliot' },
      { name: 'Google Play Console', proof: 'Owned every Android release.', where: 'Acceliot' },
    ],
  },
  {
    group: 'Data and cloud',
    result: 'Kept every customer’s data separate, at three companies.',
    where: 'Selfbook, Acceliot, Surefront',
    skills: [
      { name: 'SQL Server', proof: 'Stores each hotel’s own rates, branding and payment account.', where: 'Selfbook' },
      { name: 'Azure SQL' },
      { name: 'PostgreSQL', proof: 'Powers private, per-brand search with pgvector.', where: 'Surefront' },
      { name: 'Azure', proof: 'Hosted the platform that reached 15 live hotels in 6 months.', where: 'Selfbook' },
      { name: 'AWS', proof: 'Hosts the APIs that the agents work from.', where: 'Surefront' },
      { name: 'Docker' },
    ],
  },
  {
    group: 'Testing and delivery',
    result: 'Zero payment incidents through launch.',
    where: 'Selfbook',
    skills: [
      { name: 'xUnit', proof: 'Refunds, cancellations and partial charges tested before launch. Zero payment incidents.', where: 'Selfbook' },
      { name: 'Jest', proof: 'More than 600 shared tests helped cut reported UI bugs from about 20 a month to 8.', where: 'Atomic Jolt' },
      { name: 'Playwright', proof: 'Tests this site on desktop and phone.', where: SITE },
      { name: 'Azure DevOps', proof: 'Set up the pipelines behind every app store release.', where: 'Acceliot' },
      { name: 'GitHub Actions' },
    ],
  },
]

/** All blocks in one list, tower by tower, top block first. */
export const blocks = towers.flatMap((t, tower) => t.skills.map((skill, i) => ({ ...skill, tower, level: t.skills.length - 1 - i })))
export const blockIndex = (tower: number, skill: number) =>
  towers.slice(0, tower).reduce((n, t) => n + t.skills.length, 0) + skill

interface TourState {
  /** Tower lit by scrolling. */
  tour: number
  /** Block under the cursor, or focused. */
  hover: number | null
  /** Block the visitor chose. */
  pick: number | null
  /** The city has assembled, so its copy can show. */
  open: boolean
}

let state: TourState = { tour: 0, hover: null, pick: null, open: false }
const listeners = new Set<() => void>()

/** Shared by the page and the 3D scene, so either can light a block. */
export const skillTour = {
  get: () => state,
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => void listeners.delete(listener)
  },
  set(change: Partial<TourState>) {
    const keys = Object.keys(change) as (keyof TourState)[]
    if (keys.every((k) => state[k] === change[k])) return
    state = { ...state, ...change }
    for (const listener of listeners) listener()
  },
}

export const chosenBlock = (s: TourState) => s.hover ?? s.pick
export const shownTower = (s: TourState) => {
  const block = chosenBlock(s)
  return block === null ? s.tour : blocks[block].tower
}
