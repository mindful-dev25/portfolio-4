import { describe, expect, it } from 'vitest'
import { blockIndex, blocks, chosenBlock, shownTower, skillTour, towers } from './skills'
import { BLOCK, city } from './scene/stops/city'

describe('skill city', () => {
  it('has one 3D block per skill, in the same order as the page', () => {
    const solid = city().solid.slice(0, blocks.length)
    expect(solid.every((b) => b.size[0] === BLOCK.width)).toBe(true)
    towers.forEach((t, ti) => t.skills.forEach((s, i) => expect(blocks[blockIndex(ti, i)].name).toBe(s.name)))
  })

  it('lists each skill once, and says where every proof comes from', () => {
    expect(new Set(blocks.map((b) => b.name)).size).toBe(blocks.length)
    for (const b of blocks) expect(!!b.proof, b.name).toBe(!!b.where)
  })

  it('keeps private figures out', () => {
    expect(JSON.stringify(towers)).not.toMatch(/\$|12,000|6,800|\b34\b/)
  })

  it('shows the hovered block first, then the chosen one, then the tour', () => {
    skillTour.set({ tour: 2, hover: null, pick: null })
    expect([chosenBlock(skillTour.get()), shownTower(skillTour.get())]).toEqual([null, 2])
    skillTour.set({ pick: blockIndex(3, 0) })
    expect(shownTower(skillTour.get())).toBe(3)
    skillTour.set({ hover: blockIndex(5, 1) })
    expect(shownTower(skillTour.get())).toBe(5)
  })
})
