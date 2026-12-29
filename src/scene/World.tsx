import { Canvas } from '@react-three/fiber'
import { Actors } from './Actors'
import { BlockPool } from './BlockPool'
import { Rig } from './Rig'
import { SkillCity } from './SkillCity'

/** The whole 3D journey, drawn behind the page. */
export default function World({ onReady }: { onReady: () => void }) {
  const lite = matchMedia('(max-width: 60rem), (pointer: coarse)').matches
  return (
    <div className="world" aria-hidden="true">
      <Canvas
        flat
        shadows="percentage"
        frameloop="demand"
        dpr={lite ? [1, 1.5] : [1, 1.75]}
        camera={{ fov: 34, near: 0.5, far: 260 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <Rig shadows lite={lite} onReady={onReady} />
        <BlockPool kind="solid" shadows />
        <BlockPool kind="lit" shadows={false} />
        <Actors />
        <SkillCity />
      </Canvas>
    </div>
  )
}
