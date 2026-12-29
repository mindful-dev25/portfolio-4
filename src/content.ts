/** Every fact on the site lives here. Animation code never contains copy. */

export const STOP_IDS = [
  'top',
  'surefront',
  'acceliot',
  'selfbook',
  'atomic-jolt',
  'skills',
  'contact',
] as const
export type StopId = (typeof STOP_IDS)[number]

export interface Company {
  id: StopId
  name: string
  role: string
  dates: string
  summary: string
  metric: { from: string; to: string; label: string }
  points: string[]
  stack: string
}

export const person = {
  name: 'Victor Thomas',
  role: 'Senior AI & Full-Stack Engineer',
  city: 'Los Angeles',
  promise: 'I build startup products from zero.',
  intro:
    'Founding engineer at two startups, building since 2013. I own features end to end, from AI agents and APIs to web and mobile apps.',
  email: 'victor.thomas515@yahoo.com',
  github: 'https://github.com/mindful-dev25',
  resume: '/victor-thomas-resume.pdf',
}

export const companies: Company[] = [
  {
    id: 'surefront',
    name: 'Surefront',
    role: 'Senior AI & Full-Stack Engineer',
    dates: 'Jan 2024 to Nov 2026',
    summary:
      'Sales reps used to assemble every buyer line sheet by hand. I built a team of AI agents that does the first draft.',
    metric: { from: '3 hours', to: '15 minutes', label: 'to prepare a line sheet' },
    points: [
      'Agents pick the assortment, write the copy and check the pricing. Reps get a finished draft to review in a React editor.',
      'Manual edits per line sheet fell from 14 to 3. Every run is traced, and a 200-case eval suite fails CI when a prompt or model change hurts quality.',
      'Monthly LLM spend is 43% lower. Quick product copy goes to a fast Claude model, while pricing logic goes to a stronger one.',
      'One brand never sees another’s data. Retrieval is scoped to each tenant’s own catalog, pricing and images.',
      'MCP servers give the agents live, permission-checked catalog, pricing and inventory data instead of nightly exports.',
    ],
    stack: 'Claude, LangGraph, LangSmith, MCP, Python, Django, React, TypeScript, PostgreSQL, pgvector, AWS',
  },
  {
    id: 'acceliot',
    name: 'Acceliot',
    role: 'Founding Mobile & Full-Stack Engineer',
    dates: 'Nov 2021 to Dec 2023',
    summary:
      'Field crews track assets with handheld RFID readers, often with no signal. I built the iOS and Android app and its API from scratch.',
    metric: { from: '4.2 seconds', to: '2.5 seconds', label: 'to open the app from cold' },
    points: [
      'The app pairs with handheld readers over Bluetooth LE and keeps working offline, then syncs when the signal returns.',
      'Moved from Xamarin.Forms to .NET MAUI five months before support ended. Weekly crashes dropped from about 40 to under 5.',
      'Owned every App Store and Google Play release, with automated tests on each build and hands-on testing on real phones and Zebra handhelds.',
      'Each enterprise customer’s assets are isolated at the data layer, so no one can see another’s.',
    ],
    stack: '.NET MAUI, Xamarin.Forms, C#, ASP.NET Core, EF Core, SQL Server, SQLite, Azure DevOps',
  },
  {
    id: 'selfbook',
    name: 'Selfbook',
    role: 'Founding Full-Stack Engineer',
    dates: 'Sep 2018 to Oct 2021',
    summary:
      'Hotels needed direct booking and payments on their own sites. I built the platform from the ground up.',
    metric: { from: '0 hotels', to: '15 hotels', label: 'live within 6 months' },
    points: [
      'Onboarding a hotel went from 5 days to 4 hours, because each property carries its own branding, rates and payment account.',
      'Guest checkout went from 6 screens to 1, in a booking widget hotels add with a single script tag.',
      'Launched in 4 languages and 9 currencies, with Stripe, Apple Pay and Google Pay built in.',
      'Zero payment incidents through launch, with refunds, cancellations and partial charges tested against a real database.',
    ],
    stack: 'C#, ASP.NET Core, EF Core, SQL Server, React, TypeScript, Redux, Stripe, Azure',
  },
  {
    id: 'atomic-jolt',
    name: 'Atomic Jolt',
    role: 'Early Frontend Engineer',
    dates: 'Mar 2013 to Aug 2018',
    summary:
      'Universities run their courses on Canvas. I built the tools that plug into it, and the shared parts those tools are made from.',
    metric: { from: '2 weeks', to: '2 days', label: 'to set up a new app' },
    points: [
      'A shared component library and starter kit gave every new product the same foundation. Six products build on it.',
      'Passed every university accessibility review by bringing key screens up to WCAG 2.0 AA.',
      'Added more than 600 tests to the shared components. Customer-reported UI bugs fell from about 20 a month to 8.',
    ],
    stack: 'React, Redux, JavaScript, Webpack, Jest, LTI 1.1, Canvas REST API',
  },
]

export const skills: { group: string; items: string }[] = [
  { group: 'AI', items: 'Claude, LangGraph, RAG, MCP, LangSmith, model routing' },
  { group: 'Backend', items: 'C#, ASP.NET Core Web API, .NET 8, EF Core, Python, Django, Django REST Framework' },
  { group: 'Web', items: 'TypeScript, JavaScript, React 19, MUI, Vite, TanStack Query, Redux' },
  { group: 'Mobile', items: '.NET MAUI, Xamarin.Forms, XAML, MVVM, App Store Connect, Google Play Console' },
  { group: 'Data and cloud', items: 'SQL Server, Azure SQL, PostgreSQL, Azure, AWS, Docker' },
  { group: 'Testing and delivery', items: 'xUnit, Jest, Playwright, Azure DevOps, GitHub Actions' },
]

export const education = {
  school: 'University of San Francisco',
  degree: 'Bachelor of Science, Computer Science',
  dates: '2009 to 2013',
}
