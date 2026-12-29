import { Color } from 'three'

export type Vec3 = [number, number, number]

/** One block at one stop. Positions are relative to that stop. */
export interface Block {
  /** Center of the block's base. */
  at: Vec3
  size: Vec3
  color: string
  turn?: number
  /** Part of the stop's story, 0 to 1, during which this block arrives. Always present when omitted. */
  when?: [number, number]
  /** Where it comes from, relative to `at`. */
  via?: Vec3
  /** Grow up from the ground instead of moving in. */
  grow?: boolean
  /** Stay invisible until its moment, then scale up on the way in. */
  fromNothing?: boolean
  /** Color before it arrives. Only used by lit blocks. */
  unlit?: string
}

export interface StopLayout {
  solid: Block[]
  lit: Block[]
}

/** Small deterministic random generator, so every visit shows the same city. */
export function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const smooth = (t: number) => {
  const c = Math.min(1, Math.max(0, t))
  return c * c * (3 - 2 * c)
}

/** Numbers per block in a packed layout. */
export const STRIDE = 17
// 0-2 at, 3-5 size, 6 turn, 7-8 when, 9-11 via, 12 grow (1) or from nothing (2), 13-15 color, 16 has unlit color

export interface Packed {
  data: Float32Array
  unlit: Float32Array
}

/** Flatten blocks into typed arrays padded to `count`. Spare blocks have no size and wait underground. */
export function pack(blocks: Block[], count: number): Packed {
  const data = new Float32Array(count * STRIDE)
  const unlit = new Float32Array(count * 3)
  const color = new Color()
  const random = seeded(count)
  for (let i = 0; i < count; i++) {
    const o = i * STRIDE
    const b = blocks[i]
    if (!b) {
      data.set([(random() - 0.5) * 16, -1, (random() - 0.5) * 12], o)
      data[o + 7] = -1
      data[o + 8] = 0
      data.set([1, 1, 1], o + 13)
      continue
    }
    data.set(b.at, o)
    data.set(b.size, o + 3)
    data[o + 6] = b.turn ?? 0
    data.set(b.when ?? [-1, 0], o + 7)
    data.set(b.via ?? [0, 0, 0], o + 9)
    data[o + 12] = b.grow ? 1 : b.fromNothing ? 2 : 0
    color.set(b.color)
    data.set([color.r, color.g, color.b], o + 13)
    if (b.unlit) {
      color.set(b.unlit)
      data[o + 16] = 1
      unlit.set([color.r, color.g, color.b], i * 3)
    }
  }
  return { data, unlit }
}
