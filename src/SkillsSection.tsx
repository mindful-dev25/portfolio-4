import { useSyncExternalStore } from 'react'
import { education } from './content'
import { blockIndex, blocks, chosenBlock, shownTower, skillTour, towers } from './skills'

export function Skills() {
  const state = useSyncExternalStore(skillTour.subscribe, skillTour.get, skillTour.get)
  const chosen = chosenBlock(state)
  const shown = shownTower(state)
  return (
    <section id="skills" className="stop skills" data-tone="firstlight" aria-labelledby="skills-title">
      <div className="city" data-open={state.open}>
        <div className="city-head">
          <h2 id="skills-title">What I work with</h2>
          <p className="education">
            {education.degree}, {education.school}, {education.dates}
          </p>
        </div>
        <ul className="towers">
          {towers.map((tower, t) => {
            const skill = chosen !== null && blocks[chosen].tower === t ? blocks[chosen] : null
            return (
              <li key={tower.group} data-shown={shown === t}>
                <h3>{tower.group}</h3>
                <ul className="tower">
                  {tower.skills.map(({ name }, i) => {
                    const block = blockIndex(t, i)
                    return (
                      <li key={name}>
                        <button
                          type="button"
                          aria-pressed={state.pick === block}
                          data-lit={chosen === block}
                          onClick={() => skillTour.set({ pick: state.pick === block ? null : block, hover: null })}
                          onFocus={(e) => e.currentTarget.matches(':focus-visible') && skillTour.set({ hover: block })}
                          onBlur={() => skillTour.set({ hover: null })}
                        >
                          {name}
                        </button>
                      </li>
                    )
                  })}
                </ul>
                <div className="proof" aria-live="polite">
                  <p className="proof-title" data-group={!skill}>{skill?.name ?? tower.group}</p>
                  <p className="proof-text">{skill ? (skill.proof ?? 'Also in my toolkit.') : tower.result}</p>
                  <p className="proof-where">{skill ? skill.where : tower.where}</p>
                </div>
              </li>
            )
          })}
        </ul>
        <p className="city-hint">Choose any block to see where I used it.</p>
      </div>
    </section>
  )
}
