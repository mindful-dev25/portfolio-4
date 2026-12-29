import { useState } from 'react'
import { Scenery } from './Scenery'
import { companies, education, person, skills, type Company } from './content'

function Header() {
  return (
    <header className="bar">
      <a className="bar-name" href="#top">
        {person.name}
      </a>
      <nav className="bar-nav" aria-label="Main">
        {companies.map((c) => (
          <a key={c.id} href={`#${c.id}`}>
            {c.name}
          </a>
        ))}
        <a href="#skills">Skills</a>
        <a href="#contact">Contact</a>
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

const TONES: Record<string, string> = {
  surefront: 'golden',
  acceliot: 'dusk',
  selfbook: 'night',
  'atomic-jolt': 'predawn',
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
        <p className="metric">
          <span className="sr-only">From </span>
          <span className="metric-from">{c.metric.from}</span>
          <span className="sr-only"> to </span>
          <span className="metric-to">{c.metric.to}</span>{' '}
          <span className="metric-label">{c.metric.label}</span>
        </p>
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
