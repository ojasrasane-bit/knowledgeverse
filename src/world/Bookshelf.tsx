import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, InstancedMesh, Object3D } from 'three'
import Box from './Box'

const SPINES = ['#6e2b2b', '#1f4d3a', '#24395c', '#8a6a2f', '#4a2f52', '#d8c9a3', '#2f5f66']
const LEVELS = [0.12, 0.69, 1.26, 1.83, 2.4]

export default function Bookshelf({ id, x, z, w, d }: { id: string; x: number; z: number; w: number; d: number }) {
  const mesh = useRef<InstancedMesh>(null)
  const books = useMemo(() => {
    const list: { pos: [number, number, number]; size: [number, number, number]; color: string }[] = []
    for (const y of LEVELS) for (const face of [-1, 1]) {
      let cursor = -w / 2 + 0.12
      while (cursor < w / 2 - 0.22) {
        const bw = 0.05 + Math.random() * 0.07, h = 0.32 + Math.random() * 0.15
        list.push({ pos: [cursor + bw / 2, y + h / 2, face * 0.22], size: [bw, h, 0.28], color: SPINES[Math.floor(Math.random() * SPINES.length)] })
        cursor += bw + 0.008 + (Math.random() < 0.04 ? 0.18 : 0)
      }
    }
    return list
  }, [w])

  useLayoutEffect(() => {
    const o = new Object3D(), c = new Color()
    books.forEach((b, i) => {
      o.position.set(...b.pos); o.scale.set(...b.size); o.updateMatrix()
      mesh.current!.setMatrixAt(i, o.matrix); mesh.current!.setColorAt(i, c.set(b.color))
    })
    mesh.current!.instanceMatrix.needsUpdate = true
    mesh.current!.instanceColor!.needsUpdate = true
    mesh.current!.computeBoundingSphere()
  }, [books])

  return (
    <group name={id} position={[x, 0, z]}>
      {[...LEVELS, 3].map(y => <Box key={y} p={[0, y - 0.04, 0]} s={[w, 0.08, d]} c="#5a3820" />)}
      {[-w / 2, 0, w / 2].map(px => <Box key={px} p={[px, 1.5, 0]} s={[0.1, 3, d + 0.04]} c="#4a2d19" />)}
      <Box p={[0, 1.5, 0]} s={[w, 3, 0.06]} c="#3b2416" />
      <instancedMesh ref={mesh} args={[undefined, undefined, books.length]} receiveShadow>
        <boxGeometry /><meshStandardMaterial roughness={0.7} />
      </instancedMesh>
    </group>
  )
}
