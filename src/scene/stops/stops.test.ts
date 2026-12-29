import { describe, expect, it } from 'vitest'
import { STOP_IDS } from '../../content'
import { pack, STRIDE } from '../blocks'
import { layouts, shots } from '.'
import { BUILDINGS } from './campus'
import { HOTELS } from './street'
import { CELLS, LAG, pickAt } from './studio'
import { OFFLINE, scanZ, SYNC } from './warehouse'

const all = layouts.map((make) => make())

describe('scene layouts', () => {
  it('has one scene and one camera shot per page section', () => {
    expect(layouts).toHaveLength(STOP_IDS.length)
    expect(shots).toHaveLength(STOP_IDS.length)
  })

  it('matches the numbers in the copy', () => {
    expect(HOTELS).toBe(15)
    expect(BUILDINGS).toBe(6)
  })

  it('finishes every arrival before the story ends', () => {
    for (const { solid, lit } of all)
      for (const { when } of [...solid, ...lit])
        if (when && when[0] < 1) {
          expect(when[1]).toBeGreaterThan(when[0])
          expect(when[1]).toBeLessThanOrEqual(1.001)
        }
    expect(pickAt(CELLS - 1) + LAG * 2 + 0.05).toBeLessThan(1)
  })

  it('scans down the aisle, loses signal midway, then syncs', () => {
    expect(scanZ(0)).toBeGreaterThan(scanZ(0.5))
    expect(OFFLINE).toBeLessThan(SYNC)
  })

  it('stays within the block budget', () => {
    expect(Math.max(...all.map((l) => l.solid.length))).toBeLessThan(600)
    expect(Math.max(...all.map((l) => l.lit.length))).toBeLessThan(700)
  })

  it('is the same city on every visit', () => {
    expect(layouts.map((make) => make())).toEqual(all)
  })

  it('packs spare blocks with no size', () => {
    const { data } = pack([], 2)
    expect([...data.slice(3, 6)]).toEqual([0, 0, 0])
    expect(data).toHaveLength(2 * STRIDE)
  })
})
