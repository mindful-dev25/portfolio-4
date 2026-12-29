import { useFrame } from '@react-three/fiber'
import { useRef, type ReactNode } from 'react'
import { AdditiveBlending, type Group, type Mesh, type MeshBasicMaterial } from 'three'
import { smooth, type Vec3 } from './blocks'
import { journey } from './journey'
import { SPACING } from './stops'
import { CELLS, cellCenter, LAG, pickAt } from './stops/studio'
import { OFFLINE, scanZ, SYNC } from './stops/warehouse'

/** Things that move through a scene. They shrink away as the camera leaves their stop. */
function Actor({ stop, children, move }: { stop: number; children: ReactNode; move: (group: Group, story: number) => void }) {
  const ref = useRef<Group>(null)
  useFrame(() => {
    const g = ref.current!
    const presence = smooth(1.6 - Math.abs(journey.position - stop) * 2.6)
    g.visible = presence > 0.01
    if (!g.visible) return
    move(g, journey.story[stop])
    g.scale.setScalar(presence)
  })
  return (
    <group position-x={stop * SPACING}>
      <group ref={ref}>{children}</group>
    </group>
  )
}

function Box({ at, size, color, lit }: { at: Vec3; size: Vec3; color: string; lit?: boolean }) {
  return (
    <mesh position={at} scale={size} castShadow={!lit} receiveShadow={!lit}>
      <boxGeometry />
      {lit ? <meshBasicMaterial color={color} toneMapped={false} /> : <meshLambertMaterial color={color} />}
    </mesh>
  )
}

/** One of the three agents. It hops from cell to cell on its own schedule. */
function Agent({ lag, color, side, tool }: { lag: number; color: string; side: number; tool: Vec3 }) {
  return (
    <Actor
      stop={1}
      move={(g, story) => {
        const step = (story - pickAt(0) - lag) / (pickAt(1) - pickAt(0))
        const cell = Math.min(CELLS - 1, Math.max(0, step))
        const i = Math.floor(cell)
        const hop = smooth((cell - i - 0.55) / 0.45)
        const [ax, , az] = cellCenter(i)
        const [bx, , bz] = cellCenter(Math.min(CELLS - 1, i + 1))
        // Before and after its shift, the agent waits beside the sheet.
        const away = 1 - smooth((step + 1.5) / 1.5) + smooth((step - CELLS) / 1.5)
        const restZ = -3 + side * 3
        const x = ax + (bx - ax) * hop
        const z = az + (bz - az) * hop
        g.position.set(x + (-5.1 - x) * away, 1.5 * (1 - away) + 0.5 * away + Math.sin(Math.PI * hop) * 0.9, z + (restZ - z) * away)
        g.rotation.y = 0.5 - hop * 0.5
      }}
    >
      <Box at={[0, 0.62, 0]} size={[1.05, 0.95, 0.95]} color={color} />
      <Box at={[0, 1.36, 0.02]} size={[0.78, 0.5, 0.74]} color="#fff6e4" />
      <Box at={[-0.17, 1.4, 0.4]} size={[0.12, 0.17, 0.04]} color="#2b1207" />
      <Box at={[0.17, 1.4, 0.4]} size={[0.12, 0.17, 0.04]} color="#2b1207" />
      <Box at={[0.35, 0, 0.35]} size={tool} color="#2b1207" />
    </Actor>
  )
}

const WALKER_LEAD = 5.5

/** The field worker, with the scan running ahead of them. */
function Walker() {
  const left = useRef<Mesh>(null)
  const screen = useRef<Mesh>(null)
  return (
    <Actor
      stop={2}
      move={(g, story) => {
        const z = scanZ(story) + WALKER_LEAD
        g.position.set(1, 0, Math.min(8, z * 0.55 - 3))
        const offline = story > OFFLINE && story < SYNC
        ;(screen.current!.material as MeshBasicMaterial).color.set(offline ? '#ffb03a' : '#62f2cf')
        g.position.y = Math.abs(Math.sin(z * 1.6)) * 0.06
        left.current!.position.z = Math.sin(z * 1.6) * 0.16
      }}
    >
      <mesh ref={left} position={[-0.2, 0.42, 0]} scale={[0.26, 0.84, 0.3]} castShadow>
        <boxGeometry />
        <meshLambertMaterial color="#232a4a" />
      </mesh>
      <Box at={[0.2, 0.42, 0]} size={[0.26, 0.84, 0.3]} color="#232a4a" />
      <Box at={[0, 1.28, 0]} size={[0.82, 0.92, 0.46]} color="#e8502e" />
      <Box at={[0, 1.3, 0.24]} size={[0.84, 0.12, 0.02]} color="#ffe2a6" lit />
      <Box at={[0, 2, 0]} size={[0.46, 0.46, 0.44]} color="#d9a37c" />
      <Box at={[0, 2.26, -0.03]} size={[0.56, 0.16, 0.6]} color="#ffc857" />
      <Box at={[0.52, 1.45, -0.4]} size={[0.2, 0.2, 0.8]} color="#e8502e" />
      <Box at={[0.52, 1.5, -0.92]} size={[0.3, 0.2, 0.42]} color="#1a2040" />
      <mesh ref={screen} position={[0.52, 1.63, -0.9]} scale={[0.24, 0.06, 0.32]}>
        <boxGeometry />
        <meshBasicMaterial toneMapped={false} />
      </mesh>
    </Actor>
  )
}

/** The scan itself: a sheet of light sweeping down the aisle. */
function Scan() {
  const sheet = useRef<Mesh>(null)
  return (
    <Actor
      stop={2}
      move={(g, story) => {
        g.position.set(0, 3.5, scanZ(story))
        const material = sheet.current!.material as MeshBasicMaterial
        material.color.set(story > OFFLINE ? '#ffb03a' : '#62f2cf')
        const active = smooth(story / 0.05) * (1 - smooth((story - 0.62) / 0.06))
        material.opacity = active * 0.24
      }}
    >
      <mesh ref={sheet}>
        <planeGeometry args={[6, 7]} />
        <meshBasicMaterial transparent depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
      </mesh>
    </Actor>
  )
}

export function Actors() {
  return (
    <>
      <Agent lag={0} color="#e8502e" side={-1} tool={[0.2, 0.5, 0.2]} />
      <Agent lag={LAG} color="#1f5f74" side={0} tool={[0.1, 0.7, 0.1]} />
      <Agent lag={LAG * 2} color="#1d8a6b" side={1} tool={[0.34, 0.2, 0.34]} />
      <Walker />
      <Scan />
    </>
  )
}
