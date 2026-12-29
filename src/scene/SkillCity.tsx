import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { BufferAttribute, BufferGeometry, CanvasTexture, SRGBColorSpace, Vector3, type Mesh, type MeshBasicMaterial } from 'three'
import { blocks, skillTour, towers } from '../skills'
import { smooth } from './blocks'
import { cityLight, popOut, TOWER_POP } from './cityLight'
import { journey } from './journey'
import { SPACING } from './stops'
import { BLOCK, blockBase, CITY, cityFits, PLINTH, towerX, towerZ } from './stops/city'

const LABELS = [...blocks.map((b) => b.name), ...towers.map((t) => t.group)]
const COLUMNS = 4
const ROWS = Math.ceil(LABELS.length / COLUMNS)
const CELL = { width: 512, height: 112 }
const FONT = '"Archivo Variable"'

function drawLabels(canvas: HTMLCanvasElement) {
  const c = canvas.getContext('2d')!
  c.clearRect(0, 0, canvas.width, canvas.height)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  LABELS.forEach((text, i) => {
    const isTower = i >= blocks.length
    c.fillStyle = isTower ? '#fff8ea' : '#0d2b33'
    let size = 58
    do c.font = `${isTower ? 760 : 660} ${size}px ${FONT}, Arial, sans-serif`
    while (c.measureText(text).width > CELL.width - 28 && --size > 20)
    c.fillText(text, ((i % COLUMNS) + 0.5) * CELL.width, (Math.floor(i / COLUMNS) + 0.5) * CELL.height + 3)
  })
}

/** One quad per label, all in one geometry so they draw in one call. */
function labelGeometry() {
  const position = new Float32Array(LABELS.length * 12)
  const uv = new Float32Array(LABELS.length * 8)
  const index: number[] = []
  LABELS.forEach((_, i) => {
    const [u, v] = [(i % COLUMNS) / COLUMNS, 1 - Math.floor(i / COLUMNS) / ROWS]
    uv.set([u, v, u + 1 / COLUMNS, v, u, v - 1 / ROWS, u + 1 / COLUMNS, v - 1 / ROWS], i * 8)
    index.push(i * 4, i * 4 + 2, i * 4 + 1, i * 4 + 2, i * 4 + 3, i * 4 + 1)
  })
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(position, 3))
  g.setAttribute('uv', new BufferAttribute(uv, 2))
  g.setIndex(index)
  return g
}

/** When only one tower fits on screen, `solo` hides the lettering of the others. */
function placeLabels(g: BufferGeometry, solo: boolean) {
  const position = g.getAttribute('position') as BufferAttribute
  for (let i = 0; i < LABELS.length; i++) {
    const isTower = i >= blocks.length
    const tower = isTower ? i - blocks.length : blocks[i].tower
    const x = towerX(tower)
    const w = (BLOCK.width / 2) * (solo ? cityLight.tower[tower] : 1)
    const h = (w * CELL.height) / CELL.width
    const y = isTower ? 0.1 + PLINTH.height / 2 : blockBase(i) + BLOCK.height / 2
    const z = towerZ(tower) + (isTower ? PLINTH.front : BLOCK.depth / 2 + popOut(i)) + 0.02
    position.setXYZ(i * 4, x - w, y + h, z)
    position.setXYZ(i * 4 + 1, x + w, y + h, z)
    position.setXYZ(i * 4 + 2, x - w, y - h, z)
    position.setXYZ(i * 4 + 3, x + w, y - h, z)
  }
  position.needsUpdate = true
}

const near = new Vector3()
const direction = new Vector3()

/** Lettering for the skill blocks, plus hover and tap. The blocks themselves belong to the shared pool. */
export function SkillCity() {
  const mesh = useRef<Mesh>(null)
  const { camera, gl, invalidate, size } = useThree()
  const solo = !cityFits(size.width, size.height)
  const geometry = useMemo(labelGeometry, [])
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = COLUMNS * CELL.width
    canvas.height = ROWS * CELL.height
    const t = new CanvasTexture(canvas)
    t.colorSpace = SRGBColorSpace
    t.anisotropy = gl.capabilities.getMaxAnisotropy()
    return t
  }, [gl])
  const placed = useRef('')

  useEffect(() => {
    const draw = () => {
      drawLabels(texture.image as HTMLCanvasElement)
      texture.needsUpdate = true
      invalidate()
    }
    draw()
    document.fonts.load(`700 40px ${FONT}`).then(draw)
  }, [texture, invalidate])

  useEffect(() => skillTour.subscribe(() => invalidate()), [invalidate])

  useEffect(() => {
    // Which block is under this point? The towers never overlap on screen, so checking front faces is enough.
    const blockAt = (e: MouseEvent) => {
      if (!skillTour.get().open || (e.target as Element).closest?.('a, button')) return null
      near.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / gl.domElement.clientHeight) * 2, 0.5).unproject(camera)
      direction.copy(near).sub(camera.position)
      const hits = (i: number, pop: number) => {
        const t = (towerZ(blocks[i].tower) + BLOCK.depth / 2 + pop - camera.position.z) / direction.z
        const x = camera.position.x + direction.x * t - CITY * SPACING
        const y = camera.position.y + direction.y * t
        return Math.abs(x - towerX(blocks[i].tower)) < BLOCK.width / 2 && y > blockBase(i) && y < blockBase(i) + BLOCK.height
      }
      // A lit block steps forward, so keep it while the pointer is over either its old or its new place.
      const { hover } = skillTour.get()
      if (hover !== null && (hits(hover, 0) || hits(hover, popOut(hover)))) return hover
      const found = blocks.findIndex((_, i) => hits(i, cityLight.tower[blocks[i].tower] * TOWER_POP))
      return found < 0 ? null : found
    }
    const root = document.documentElement
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !skillTour.get().open) return
      const hover = blockAt(e)
      root.style.cursor = hover === null ? '' : 'pointer'
      skillTour.set({ hover })
    }
    const click = (e: MouseEvent) => {
      const block = blockAt(e)
      if (block !== null) skillTour.set({ pick: skillTour.get().pick === block ? null : block })
    }
    const left = skillTour.subscribe(() => {
      if (!skillTour.get().open) root.style.cursor = ''
    })
    addEventListener('pointermove', move, { passive: true })
    addEventListener('click', click)
    return () => {
      left()
      root.style.cursor = ''
      removeEventListener('pointermove', move)
      removeEventListener('click', click)
    }
  }, [camera, gl])

  useFrame(() => {
    const m = mesh.current!
    const away = journey.position - CITY
    const opacity = away < 0 ? smooth((away + 0.07) / 0.06) : 1 - smooth(away / 0.05)
    m.visible = opacity > 0.01
    if (!m.visible) return
    ;(m.material as MeshBasicMaterial).opacity = opacity
    const key = `${cityLight.version}|${solo}`
    if (placed.current !== key) {
      placeLabels(geometry, solo)
      placed.current = key
    }
  })

  return (
    <mesh ref={mesh} geometry={geometry} position-x={CITY * SPACING} frustumCulled={false} visible={false}>
      <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} fog={false} />
    </mesh>
  )
}
