import { Canvas } from '@react-three/fiber'
import { Actors } from './Actors'
import { BlockPool } from './BlockPool'
import { Rig } from './Rig'

/** The whole 3D journey, drawn behind the page. */
export default function World({ onReady }: { onReady: () => void }) {
  return (
    <div className="world" aria-hidden="true">
      <Canvas
        flat
        shadows="percentage"
        frameloop="demand"
        dpr={[1, 1.75]}
        camera={{ fov: 34, near: 0.5, far: 260 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <Rig shadows onReady={onReady} />
        <BlockPool kind="solid" shadows />
        <BlockPool kind="lit" shadows={false} />
        <Actors />
      </Canvas>
    </div>
  )
}
