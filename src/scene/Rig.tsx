import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  BackSide,
  Color,
  Fog,
  Vector3,
  type DirectionalLight,
  type HemisphereLight,
  type Mesh,
  type MeshBasicMaterial,
  type MeshLambertMaterial,
  type PerspectiveCamera,
} from 'three'
import { smooth, type Vec3 } from './blocks'
import { setDaylight } from './daylight'
import { updateCity, cityLight } from './cityLight'
import { advance, connectScroll, journey } from './journey'
import { shots, SPACING } from './stops'
import { aimAtCity, CITY, cityFits } from './stops/city'

const WHITE = new Color('#fff')
const eye = new Vector3()
const look = new Vector3()
const nextEye = new Vector3()
const nextLook = new Vector3()

function frameShot(stop: number, outEye: Vector3, outLook: Vector3, pullBack: number) {
  const { from, to } = shots[stop]
  const t = journey.story[stop]
  const mix = (out: Vector3, a: Vec3, b: Vec3) =>
    out.set(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t)
  mix(outLook, from.look, to.look)
  mix(outEye, from.eye, to.eye).sub(outLook).multiplyScalar(pullBack).add(outLook)
  outEye.x += stop * SPACING
  outLook.x += stop * SPACING
}

const skyVertex = /* glsl */ `
  varying vec3 vDirection;
  void main() {
    vDirection = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const skyFragment = /* glsl */ `
  uniform vec3 uSky;
  uniform vec3 uHorizon;
  varying vec3 vDirection;
  void main() {
    float height = normalize(vDirection).y;
    gl_FragColor = vec4(mix(uHorizon, uSky, smoothstep(-0.02, 0.26, height)), 1.0);
    #include <colorspace_fragment>
  }
`

/** Scroll, camera, sky, sun and ground: everything that changes with the time of day. */
export function Rig({ shadows, lite, onReady }: { shadows: boolean; lite: boolean; onReady: () => void }) {
  const { scene, invalidate, size, gl, setDpr } = useThree()
  // The page tints its haze and header with the current sky.
  const tinted = useMemo(
    () => [gl.domElement.closest<HTMLElement>('.world')!, document.querySelector<HTMLElement>('.bar')!],
    [gl],
  )
  const pointer = useRef({ x: 0, y: 0, easedX: 0, easedY: 0 })
  const camera = useThree((s) => s.camera) as PerspectiveCamera
  const sun = useRef<DirectionalLight>(null)
  const fill = useRef<HemisphereLight>(null)
  const sky = useRef<Mesh>(null)
  const ground = useRef<Mesh>(null)
  const disc = useRef<Mesh>(null)
  const uniforms = useMemo(() => ({ uSky: { value: new Color() }, uHorizon: { value: new Color() } }), [])
  const frames = useRef(0)
  const resting = useRef(true)
  const lastView = useRef('')
  const lastTint = useRef('')
  const pace = useRef({ frames: 0, total: 0, done: false })
  // Same rule as the aspect-ratio queries in styles.css.
  const wide = size.width > size.height

  useEffect(() => connectScroll(invalidate), [invalidate])

  // The view leans slightly toward the cursor.
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const lean = (e: PointerEvent) => {
      pointer.current.x = e.clientX / innerWidth - 0.5
      pointer.current.y = e.clientY / innerHeight - 0.5
      invalidate()
    }
    addEventListener('pointermove', lean, { passive: true })
    return () => removeEventListener('pointermove', lean)
  }, [invalidate])

  useEffect(() => {
    scene.fog = new Fog('#fff', 34, 92)
    return () => {
      scene.fog = null
    }
  }, [scene])

  useEffect(() => {
    camera.fov = 34
    invalidate()
  }, [camera, size, invalidate])

  useFrame((_, delta) => {
    // If continuous motion runs slowly, trade sharpness for smoothness, once.
    const p = pace.current
    if (!p.done && delta < 0.25 && frames.current > 20) {
      p.total += delta
      if (++p.frames === 45) {
        if (p.total / p.frames > 1 / 42) {
          setDpr(1)
          p.done = true
        }
        p.frames = p.total = 0
      }
    }

    // Follow real time, so slow devices stay in step with the page. The first frame after a rest starts small.
    const dt = resting.current ? 1 / 60 : Math.min(delta, 0.5)
    let moving = advance(dt, frames.current === 0)
    if (updateCity(dt)) moving = true
    const position = journey.position
    const stop = Math.min(Math.floor(position), shots.length - 2)
    const t = smooth(position - stop)
    const pullBack = wide ? 1 : Math.min(1.7, Math.max(1, 1.05 / camera.aspect))

    const { width, height } = size
    const frame = (n: number, outEye: Vector3, outLook: Vector3) =>
      n === CITY ? aimAtCity(outEye, outLook, width, height, cityLight.focus) : frameShot(n, outEye, outLook, pullBack)
    frame(stop, eye, look)
    if (t > 0) {
      frame(stop + 1, nextEye, nextLook)
      eye.lerp(nextEye, t)
      look.lerp(nextLook, t)
      eye.y += Math.sin(Math.PI * t) * 5
    }
    const lean = pointer.current
    const ease = 1 - Math.exp(-dt * 5)
    lean.easedX += (lean.x - lean.easedX) * ease
    lean.easedY += (lean.y - lean.easedY) * ease
    if (Math.abs(lean.x - lean.easedX) + Math.abs(lean.y - lean.easedY) > 0.002) moving = true
    eye.x += lean.easedX * 1.6
    eye.y -= lean.easedY * 0.8

    // Leave room for the copy: subject on the right on wide screens, low on tall ones, centered for the full city.
    const inCity = cityFits(width, height) ? smooth(1 - Math.abs(position - CITY)) : 0
    const view = `${width}|${height}|${inCity.toFixed(3)}`
    if (view !== lastView.current) {
      lastView.current = view
      if (wide) camera.setViewOffset(width, height, -width * 0.17 * (1 - inCity), 0, width, height)
      else camera.setViewOffset(width, height, 0, -height * 0.2, width, height)
      tinted[0].style.setProperty('--city', inCity.toFixed(3))
    }

    camera.position.copy(eye)
    camera.lookAt(look)

    const light = setDaylight(position)
    uniforms.uSky.value.copy(light.sky)
    uniforms.uHorizon.value.copy(light.horizon)
    if (scene.fog) scene.fog.color.copy(light.horizon)
    sky.current!.position.copy(eye)

    const centerX = position * SPACING
    ground.current!.position.x = centerX
    ;(ground.current!.material as MeshLambertMaterial).color.copy(light.ground)

    const s = sun.current!
    s.color.copy(light.sun)
    s.intensity = light.sunPower
    s.target.position.set(centerX, 0, 0)
    s.target.updateMatrixWorld()
    s.position.copy(light.from).multiplyScalar(45).add(s.target.position)
    fill.current!.color.copy(light.horizon).lerp(WHITE, 0.45)
    fill.current!.groundColor.copy(light.ground).lerp(WHITE, 0.2)
    fill.current!.intensity = light.fill

    const tint = light.sky.getStyle()
    if (tint !== lastTint.current) {
      lastTint.current = tint
      for (const el of tinted) el.style.setProperty('--haze', tint)
    }

    const d = disc.current!
    d.visible = light.discSize > 0.2
    d.position.copy(light.disc).multiplyScalar(150).add(eye)
    d.lookAt(eye)
    d.scale.setScalar(light.discSize)
    ;(d.material as MeshBasicMaterial).color.copy(light.sun)

    if (++frames.current === 3) onReady()
    resting.current = !moving
    if (moving || frames.current < 3) invalidate()
  }, -1)

  return (
    <>
      <hemisphereLight ref={fill} />
      <directionalLight
        ref={sun}
        castShadow={shadows}
        shadow-mapSize={lite ? [1024, 1024] : [2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.05}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={26}
        shadow-camera-bottom={-26}
        shadow-camera-near={1}
        shadow-camera-far={110}
      />
      <mesh ref={sky} frustumCulled={false} renderOrder={-2}>
        <sphereGeometry args={[180, 24, 24]} />
        <shaderMaterial
          side={BackSide}
          depthWrite={false}
          fog={false}
          uniforms={uniforms}
          vertexShader={skyVertex}
          fragmentShader={skyFragment}
        />
      </mesh>
      <mesh ref={disc} renderOrder={-1}>
        <circleGeometry args={[1, 48]} />
        <meshBasicMaterial fog={false} toneMapped={false} />
      </mesh>
      <mesh ref={ground} rotation-x={-Math.PI / 2} receiveShadow={shadows}>
        <planeGeometry args={[500, 500]} />
        <meshLambertMaterial />
      </mesh>
    </>
  )
}
