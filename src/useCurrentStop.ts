import { useEffect, useState } from 'react'
import { STOP_IDS, type StopId } from './content'

/** The section the visitor is in, for the header color and navigation. */
export function useCurrentStop(): StopId {
  const [current, setCurrent] = useState<StopId>('top')
  useEffect(() => {
    // With the 3D, the light has changed by the time a section reaches mid-screen.
    const line = document.documentElement.dataset.motion === 'full' ? 48 : 4
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent(e.target.id as StopId)
      },
      { rootMargin: `-${line}% 0px -${99 - line}% 0px` },
    )
    for (const id of STOP_IDS) observer.observe(document.getElementById(id)!)
    return () => observer.disconnect()
  }, [])
  return current
}
