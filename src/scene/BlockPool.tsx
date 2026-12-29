import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, DynamicDrawUsage, InstancedBufferAttribute, type InstancedMesh } from 'three'
import { blocks as skillBlocks } from '../skills'
import { pack, seeded, smooth, STRIDE, type Packed } from './blocks'
import { cityLight, popOut } from './cityLight'
import { journey } from './journey'
import { layouts, SPACING } from './stops'
import { CITY } from './stops/city'

interface Pools {
  count: number
  packed: Packed[]
  delays: Float32Array
}

function usePool(kind: 'solid' | 'lit'): Pools {
  return useMemo(() => {
    const stops = layouts.map((make) => make()[kind])
    const count = Math.max(1, ...stops.map((s) => s.length))
    const random = seeded(kind === 'solid' ? 21 : 22)
    return {
      count,
      packed: stops.map((s) => pack(s, count)),
      delays: Float32Array.from({ length: count }, () => random() * 0.45),
    }
  }, [kind])
}

// Scratch space for one block: x y z, w h d, turn, r g b
const A = new Float32Array(10)
const B = new Float32Array(10)

const SHOWN = new Color('#ffe3a1')
const CHOSEN = new Color('#ff8a5c')

/** Light up a skill block according to the tour and the visitor's choice. */
function lightSkill(out: Float32Array, i: number) {
  const shown = cityLight.tower[skillBlocks[i].tower]
  const chosen = cityLight.block[i]
  out[2] += popOut(i)
  out[7] += (SHOWN.r - out[7]) * shown
  out[8] += (SHOWN.g - out[8]) * shown
  out[9] += (SHOWN.b - out[9]) * shown
  out[7] += (CHOSEN.r - out[7]) * chosen
  out[8] += (CHOSEN.g - out[8]) * chosen
  out[9] += (CHOSEN.b - out[9]) * chosen
}

/** Resolve one block at one stop, given how far that stop's story has played. */
function resolve(out: Float32Array, { data, unlit }: Packed, i: number, stop: number, story: number) {
  const o = i * STRIDE
  const p = smooth((story - data[o + 7]) / (data[o + 8] - data[o + 7]))
  const away = 1 - p
  const grow = data[o + 12]
  out[0] = data[o] + stop * SPACING + data[o + 9] * away
  out[1] = data[o + 1] + data[o + 10] * away
  out[2] = data[o + 2] + data[o + 11] * away
  const size = grow === 2 ? Math.min(1, p * 4) : 1
  out[3] = data[o + 3] * size
  out[4] = data[o + 4] * (grow === 1 ? p : size)
  out[5] = data[o + 5] * size
  out[6] = data[o + 6]
  const dark = data[o + 16] ? away : 0
  for (let c = 0; c < 3; c++) out[7 + c] = data[o + 13 + c] * (1 - dark) + unlit[i * 3 + c] * dark
}

/**
 * Every block on the site belongs to one of two pools, drawn in one call each.
 * Between stops, each block flies from its old place to its new one.
 */
export function BlockPool({ kind, shadows }: { kind: 'solid' | 'lit'; shadows: boolean }) {
  const mesh = useRef<InstancedMesh>(null)
  const pool = usePool(kind)
  const last = useRef('')

  useLayoutEffect(() => {
    const m = mesh.current!
    m.instanceMatrix.setUsage(DynamicDrawUsage)
    m.instanceColor = new InstancedBufferAttribute(new Float32Array(pool.count * 3), 3)
    m.instanceColor.setUsage(DynamicDrawUsage)
    last.current = ''
  }, [pool])

  useFrame(() => {
    const m = mesh.current!
    const stop = Math.min(Math.floor(journey.position), layouts.length - 2)
    const travel = journey.position - stop
    const [storyA, storyB] = [journey.story[stop], journey.story[stop + 1]]
    const key = `${journey.position}|${storyA}|${storyB}|${cityLight.version}`
    if (key === last.current) return
    last.current = key

    const matrix = m.instanceMatrix.array as Float32Array
    const color = m.instanceColor!.array as Float32Array
    const [from, to] = [pool.packed[stop], pool.packed[stop + 1]]

    for (let i = 0; i < pool.count; i++) {
      const delay = pool.delays[i]
      const t = smooth((travel - delay) / 0.55)
      const isSkill = kind === 'solid' && i < skillBlocks.length
      resolve(A, from, i, stop, storyA)
      if (isSkill && stop === CITY) lightSkill(A, i)
      if (t > 0) {
        resolve(B, to, i, stop + 1, storyB)
        if (isSkill && stop + 1 === CITY) lightSkill(B, i)
        for (let k = 0; k < 10; k++) A[k] += (B[k] - A[k]) * t
        const flight = Math.sin(Math.PI * t)
        A[1] += flight * (3 + delay * 22)
        A[6] += flight * (delay * 10 - 2)
        // Large pieces shrink in flight so they never fill the screen.
        const s = 1 - flight * 0.55
        A[3] *= s
        A[4] *= s
        A[5] *= s
      }
      const cos = Math.cos(A[6])
      const sin = Math.sin(A[6])
      const o = i * 16
      matrix[o] = cos * A[3]
      matrix[o + 1] = 0
      matrix[o + 2] = -sin * A[3]
      matrix[o + 3] = 0
      matrix[o + 4] = 0
      matrix[o + 5] = A[4]
      matrix[o + 6] = 0
      matrix[o + 7] = 0
      matrix[o + 8] = sin * A[5]
      matrix[o + 9] = 0
      matrix[o + 10] = cos * A[5]
      matrix[o + 11] = 0
      matrix[o + 12] = A[0]
      matrix[o + 13] = A[1] + A[4] / 2
      matrix[o + 14] = A[2]
      matrix[o + 15] = 1
      color.set(A.subarray(7, 10), i * 3)
    }
    m.instanceMatrix.needsUpdate = true
    m.instanceColor!.needsUpdate = true
  })

  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, pool.count]}
      frustumCulled={false}
      castShadow={shadows && kind === 'solid'}
      receiveShadow={shadows && kind === 'solid'}
    >
      <boxGeometry />
      {kind === 'solid' ? <meshLambertMaterial /> : <meshBasicMaterial toneMapped={false} />}
    </instancedMesh>
  )
}
