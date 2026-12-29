import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Scenery } from './Scenery'
import { companies, education, person, skills, type Company, type StopId } from './content'
import { useCurrentStop } from './useCurrentStop'

const TONES: Record<StopId, string> = {
  top: 'day',
  surefront: 'golden',
  acceliot: 'dusk',
  selfbook: 'night',
  'atomic-jolt': 'predawn',
  skills: 'firstlight',
  contact: 'sunrise',
}

const LINKS: { id: StopId; label: string }[] = [
  ...companies.map((c) => ({ id: c.id, label: c.name })),
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
]

// The server has no layout to measure.
const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

function Header() {
  const current = useCurrentStop()
  const nav = useRef<HTMLElement>(null)
  // Slide the marker under the current link.
  useClientLayoutEffect(() => {
    const place = () => {
      const link = nav.current!.querySelector<HTMLElement>('[aria-current]')
      nav.current!.style.setProperty('--marker', link ? `${link.offsetLeft + link.offsetWidth / 2}px` : '-1.5rem')
    }
    place()
    document.fonts.ready.then(place)
    addEventListener('resize', place)
    return () => removeEventListener('resize', place)
  }, [current])
  return (
    <header className="bar" data-tone={TONES[current]}>
      <a className="bar-name" href="#top">
        {person.name}
      </a>
      <nav className="bar-nav" aria-label="Main" ref={nav} data-started={current !== 'top'}>
        {LINKS.map(({ id, label }) => (
          <a key={id} href={`#${id}`} aria-current={id === current ? 'true' : undefined}>
            {label}
          </a>
        ))}
      </nav>
      <a className="bar-resume" href={person.resume}>
        Resume
      </a>
    </header>
  )
}

function Hero() {
  return (
    <section id="top" className="stop hero" data-tone="day">
      <div className="hero-copy">
        <h1>
          <span>Victor</span> <span>Thomas</span>
        </h1>
        <p className="promise">{person.promise}</p>
        <p className="role">
          {person.role}, {person.city}
        </p>
        <p className="intro">{person.intro}</p>
        <p className="actions">
          <a className="button" href={person.resume}>
            Read my resume
          </a>
          <a className="text-link" href="#surefront">
            See the work
          </a>
        </p>
      </div>
    </section>
  )
}

/** Before and after. The old number is struck out as it scrolls into view. */
function Metric({ metric }: { metric: Company['metric'] }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { rootMargin: '0px 0px -22% 0px' })
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])
  return (
    <p className="metric" ref={ref} data-seen={seen}>
      <span className="sr-only">From </span>
      <span className="metric-from">{metric.from}</span>
      <span className="sr-only"> to </span>
      <span className="metric-to">
        <span>{metric.to}</span>
      </span>{' '}
      <span className="metric-label">{metric.label}</span>
    </p>
  )
}

function CompanyStop({ company: c }: { company: Company }) {
  return (
    <section id={c.id} className="stop company" data-tone={TONES[c.id]} aria-labelledby={`${c.id}-name`}>
      <div className="column">
        <div className="opening">
          <h2 id={`${c.id}-name`}>{c.name}</h2>
          <p className="role">
            {c.role}
            <br />
            {c.dates}
          </p>
          <p className="summary">{c.summary}</p>
        </div>
        <Metric metric={c.metric} />
        <ul className="points">
          {c.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <p className="stack">Built with {c.stack}.</p>
      </div>
    </section>
  )
}

function Skills() {
  return (
    <section id="skills" className="stop skills" data-tone="firstlight" aria-labelledby="skills-title">
      <div className="wide">
        <h2 id="skills-title">What I work with</h2>
        <dl>
          {skills.map((s) => (
            <div key={s.group}>
              <dt>{s.group}</dt>
              <dd>{s.items}</dd>
            </div>
          ))}
          <div>
            <dt>Education</dt>
            <dd>
              {education.degree}, {education.school}, {education.dates}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  )
}

function CopyEmail() {
  const [status, setStatus] = useState('')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(person.email)
      setStatus('Email copied')
    } catch {
      setStatus('Copying is blocked here. Select the address instead.')
    }
  }
  return (
    <>
      <button type="button" className="text-link" onClick={copy}>
        Copy email
      </button>
      <span className="copy-status" role="status">
        {status}
      </span>
    </>
  )
}

function Contact() {
  return (
    <section id="contact" className="stop contact" data-tone="sunrise" aria-labelledby="contact-title">
      <div className="contact-copy">
        <h2 id="contact-title">What are you building next?</h2>
        <p className="intro">
          I do my best work on small teams where priorities move fast and shipping matters more than process.
        </p>
        <p className="email">
          <a href={`mailto:${person.email}`}>{person.email}</a>
        </p>
        <p className="actions">
          <a className="button" href={person.resume}>
            Read my resume
          </a>
          <CopyEmail />
          <a className="text-link" href={person.github}>
            GitHub
          </a>
        </p>
      </div>
    </section>
  )
}

export default function App() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Scenery />
      <Header />
      <main id="main">
        <Hero />
        {companies.map((c) => (
          <CompanyStop key={c.id} company={c} />
        ))}
        <Skills />
        <Contact />
      </main>
    </>
  )
}
