import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Mesh } from 'three'
import { SHELVES } from './layout'

/** Bobbing marker over the target shelf, drawn on top so it shows through other shelves. */
export default function Waypoint({ shelfId }: { shelfId: string }) {
  const arrow = useRef<Mesh>(null)
  useFrame(({ clock }) => { if (arrow.current) arrow.current.position.y = 3.9 + Math.sin(clock.elapsedTime * 3) * 0.2 })
  const shelf = SHELVES.find(s => s.id === shelfId)
  if (!shelf) return null
  return (
    <group position={[shelf.x, 0, shelf.z]}>
      <mesh ref={arrow} rotation-x={Math.PI} renderOrder={10}>
        <coneGeometry args={[0.35, 0.8, 4]} />
        <meshBasicMaterial color="#ffb020" depthTest={false} transparent />
      </mesh>
      <pointLight position={[0, 3.4, 0]} color="#ffb020" intensity={8} distance={5} />
    </group>
  )
}
