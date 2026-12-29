import { Component, lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from 'react'

const World = lazy(() => import('./scene/World'))

/** If the 3D fails for any reason, the page keeps working without it. */
class Fallback extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    delete document.documentElement.dataset.scene
    delete document.documentElement.dataset.motion
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export function Scenery() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    // Set in index.html when the device supports WebGL and the visitor hasn't asked for less motion.
    if (document.documentElement.dataset.motion !== 'full') return
    // Let the text paint first.
    const start = () => setShow(true)
    const id = setTimeout(start, 60)
    return () => clearTimeout(id)
  }, [])
  const ready = useCallback(() => {
    document.documentElement.dataset.scene = 'live'
  }, [])
  if (!show) return null
  return (
    <Fallback>
      <Suspense fallback={null}>
        <World onReady={ready} />
      </Suspense>
    </Fallback>
  )
}
