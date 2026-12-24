import { useMemo } from 'react'
import Box from './Box'
import Bookshelf from './Bookshelf'
import Outdoors from './Outdoors'
import Furniture from './Furniture'
import { ROOM, SHELVES } from './layout'
import { plankTexture } from './textures'

const { width: W, depth: D, height: H } = ROOM

export default function Library() {
  const floor = useMemo(() => plankTexture(6, 9), [])
  return (
    <>
      <color attach="background" args={['#a9c4dc']} />
      <hemisphereLight args={['#fff1da', '#4a3524', 0.9]} />
      <directionalLight position={[10, 14, 6]} intensity={1.4} color="#ffd9a6" castShadow
        shadow-mapSize={[2048, 2048]} shadow-bias={-0.0005}
        shadow-camera-left={-22} shadow-camera-right={22} shadow-camera-top={22} shadow-camera-bottom={-22} />
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[W, D]} /><meshStandardMaterial map={floor} roughness={0.5} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} position-y={H}>
        <planeGeometry args={[W, D]} /><meshStandardMaterial color="#e9e0cc" emissive="#3a3226" />
      </mesh>
      {[-D / 2, D / 2].map(z => (
        <mesh key={z} position={[0, H / 2, z]} rotation-y={z > 0 ? Math.PI : 0} receiveShadow>
          <planeGeometry args={[W, H]} /><meshStandardMaterial color="#cfc3a8" />
        </mesh>
      ))}
      {[-1, 1].map(side => (
        <group key={side} position={[side * W / 2, 0, 0]}>
          {Array.from({ length: 13 }, (_, i) => <Box key={i} p={[0, H / 2, -D / 2 + i * 3]} s={[0.16, H, 0.14]} c="#2b302d" />)}
          {[0.35, 4.2, H - 0.15].map(y => <Box key={y} p={[0, y, 0]} s={[0.18, y < 1 ? 0.7 : 0.14, D]} c="#2b302d" />)}
        </group>
      ))}
      {[-12, -6, 0, 6, 12].map(z => (
        <group key={z}>
          <Box p={[0, H - 0.2, z + 3]} s={[W, 0.35, 0.3]} c="#5a3820" />
          <Box p={[0, H - 1, z]} s={[0.02, 2, 0.02]} c="#2b302d" />
          <mesh position={[0, H - 2.1, z]}>
            <sphereGeometry args={[0.25, 24, 16]} /><meshBasicMaterial color="#ffe3ad" />
          </mesh>
          <pointLight position={[0, H - 2.4, z]} intensity={14} distance={12} color="#ffc877" />
        </group>
      ))}
      {SHELVES.map(s => <Bookshelf key={s.id} {...s} />)}
      <Furniture />
      <Outdoors />
      {/* Carpet runner down the central aisle */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.01} receiveShadow>
        <planeGeometry args={[4.2, D - 4]} /><meshStandardMaterial color="#6e2b2b" roughness={1} />
      </mesh>
    </>
  )
}
