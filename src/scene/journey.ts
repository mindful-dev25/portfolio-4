import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { STOP_IDS } from '../content'

gsap.registerPlugin(ScrollTrigger)

const COUNT = STOP_IDS.length
const clamp01 = (n: number) => Math.min(1, Math.max(0, n))

/** Raw scroll targets, written by ScrollTrigger. */
const arrivals = new Array<number>(COUNT).fill(0)
const stories = new Array<number>(COUNT).fill(0)
arrivals[0] = 1

/** Smoothed values the scene reads every frame. */
export const journey = {
  /** 0 at the hero, 6 at contact, fractional while traveling. */
  position: 0,
  /** How far each stop's own story has played, 0 to 1. */
  story: new Array<number>(COUNT).fill(0),
}

/** The first blocks land by themselves on load. Scrolling lands the rest. */
const INTRO = 0.45
let intro = 0

const targetPosition = () => arrivals.reduce((sum, n) => sum + n, 0) - 1

/** Connect the page sections to the journey. `onScroll` is called whenever a target changes. */
export function connectScroll(onScroll: () => void) {
  const context = gsap.context(() => {
    STOP_IDS.forEach((id, i) => {
      const trigger = document.getElementById(id)
      if (!trigger) return
      if (i > 0) {
        const write = (self: ScrollTrigger) => {
          arrivals[i] = self.progress
          onScroll()
        }
        // Contact brightens the sky, so it finishes before its dark text is far up the page.
        const end = i === COUNT - 1 ? 'top 48%' : 'top 15%'
        ScrollTrigger.create({ trigger, start: 'top 90%', end, onUpdate: write, onRefresh: write })
      }
      const write = (self: ScrollTrigger) => {
        stories[i] = i === 0 ? INTRO + (1 - INTRO) * self.progress : self.progress
        onScroll()
      }
      ScrollTrigger.create({
        trigger,
        start: i === 0 ? 'top top' : 'top 35%',
        end: i === COUNT - 1 ? 'bottom bottom' : 'bottom 115%',
        onUpdate: write,
        onRefresh: write,
      })
    })
  })
  // Web fonts change section heights.
  document.fonts.ready.then(() => ScrollTrigger.refresh())
  return () => context.revert()
}

/** Ease toward the scroll targets. Returns true while still moving. */
export function advance(dt: number, instant = false) {
  const k = instant ? 1 : 1 - Math.exp(-dt * 5.5)
  let moving = false
  const step = (from: number, to: number) => {
    const gap = to - from
    if (Math.abs(gap) < 0.0004) return to
    moving = true
    return from + gap * k
  }
  journey.position = Math.min(COUNT - 1, Math.max(0, step(journey.position, targetPosition())))
  for (let i = 0; i < COUNT; i++) journey.story[i] = clamp01(step(journey.story[i], stories[i]))
  if (intro < 1) {
    intro = Math.min(1, intro + dt / 2.4)
    moving = true
  }
  journey.story[0] = Math.min(journey.story[0], INTRO * intro + (intro < 1 ? 0 : 1))
  return moving
}
