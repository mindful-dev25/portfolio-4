import { Color, Vector3 } from 'three'

/** Light for each stop, in page order. Sky colors match the section colors in styles.css. */
interface Light {
  sky: string
  horizon: string
  ground: string
  sun: string
  sunPower: number
  fill: number
  /** Direction from the subject toward the light. */
  from: [number, number, number]
  /** Visible sun: direction from the camera, and size. Zero size hides it. */
  disc: [number, number, number]
  discSize: number
}

const LIGHTS: Light[] = [
  // Late afternoon
  { sky: '#a9c4d0', horizon: '#d5d6cb', ground: '#cdb998', sun: '#fff0d2', sunPower: 2.1, fill: 2.5, from: [-10, 11, 7], disc: [0.6, 0.5, -1], discSize: 0 },
  // Golden hour
  { sky: '#f0a95b', horizon: '#f8c98a', ground: '#d98a45', sun: '#ffd9a0', sunPower: 2.4, fill: 2, from: [9, 7, -6], disc: [0.62, 0.17, -1], discSize: 9 },
  // Dusk
  { sky: '#3c4a73', horizon: '#6a5f86', ground: '#3d4269', sun: '#ffb59a', sunPower: 1.1, fill: 1.5, from: [8, 10, 8], disc: [0.6, -0.1, -1], discSize: 0 },
  // Night
  { sky: '#0c1630', horizon: '#1d2a50', ground: '#16213f', sun: '#9db4ff', sunPower: 0.7, fill: 0.85, from: [-7, 12, 6], disc: [0.6, -0.1, -1], discSize: 0 },
  // Before dawn
  { sky: '#1a4152', horizon: '#3b6b70', ground: '#28535c', sun: '#cfeee4', sunPower: 1.2, fill: 1.25, from: [-8, 11, 5], disc: [0.6, -0.1, -1], discSize: 0 },
  // First light
  { sky: '#35616b', horizon: '#5b7f7f', ground: '#3b666c', sun: '#ffe0c0', sunPower: 1.2, fill: 1.3, from: [9, 6, -4], disc: [0.5, -0.12, -1], discSize: 8 },
  // Sunrise
  { sky: '#f6b18f', horizon: '#ffdcae', ground: '#dd9674', sun: '#fff0cf', sunPower: 2.3, fill: 2.5, from: [9, 6, -9], disc: [0.5, 0.13, -1], discSize: 12 },
]

const parsed = LIGHTS.map((l) => ({
  ...l,
  sky: new Color(l.sky),
  horizon: new Color(l.horizon),
  ground: new Color(l.ground),
  sun: new Color(l.sun),
  from: new Vector3(...l.from).normalize(),
  disc: new Vector3(...l.disc).normalize(),
}))

export const daylight = {
  sky: new Color(),
  horizon: new Color(),
  ground: new Color(),
  sun: new Color(),
  sunPower: 1,
  fill: 1,
  from: new Vector3(),
  disc: new Vector3(),
  discSize: 0,
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** Blend the light for a position along the journey, where 0 is the hero and 6 is contact. */
export function setDaylight(position: number) {
  const i = Math.min(Math.floor(position), parsed.length - 2)
  const t = position - i
  const a = parsed[i]
  const b = parsed[i + 1]
  for (const key of ['sky', 'horizon', 'ground', 'sun'] as const) daylight[key].lerpColors(a[key], b[key], t)
  for (const key of ['sunPower', 'fill', 'discSize'] as const) daylight[key] = mix(a[key], b[key], t)
  daylight.from.lerpVectors(a.from, b.from, t).normalize()
  daylight.disc.lerpVectors(a.disc, b.disc, t).normalize()
  return daylight
}
