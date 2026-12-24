import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Vector3 } from 'three'
import { SHELVES } from '../world/layout'

const REACH = 1.6

/** Reports the shelf that is within reach and in front of the player. */
export default function ShelfProximity({ onChange }: { onChange: (id: string | null) => void }) {
  const current = useRef<string | null>(null)
  const look = useRef(new Vector3())
  useFrame(({ camera }) => {
    camera.getWorldDirection(look.current).setY(0).normalize()
    const { x, z } = camera.position
    let found: string | null = null, best = REACH
    for (const s of SHELVES) {
      const dx = Math.max(s.x - s.w / 2, Math.min(x, s.x + s.w / 2)) - x
      const dz = Math.max(s.z - s.d / 2, Math.min(z, s.z + s.d / 2)) - z
      const dist = Math.hypot(dx, dz)
      if (dist < best && (dx * look.current.x + dz * look.current.z) / (dist || 1) > 0.4) { found = s.id; best = dist }
    }
    if (found !== current.current) { current.current = found; onChange(found) }
  })
  return null
}
