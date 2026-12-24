import Box from './Box'
import { CHAIR_SPOTS, COLUMNS, PLANTS, ROOM, TABLES } from './layout'

export default function Furniture() {
  return (
    <>
      {TABLES.map(t => (
        <group key={t.z} position={[t.x, 0, t.z]}>
          <Box p={[0, 0.76, 0]} s={[t.w, 0.08, t.d]} c="#6b4226" />
          {[-1, 1].flatMap(a => [-1, 1].map(b => <Box key={`${a}${b}`} p={[a * 0.98, 0.36, b * 0.48]} s={[0.09, 0.72, 0.09]} c="#3b2416" />))}
          <Box p={[0, 0.97, 0]} s={[0.04, 0.35, 0.04]} c="#c99a4b" />
          <mesh position={[0, 1.16, 0]}>
            <boxGeometry args={[0.55, 0.12, 0.2]} />
            <meshStandardMaterial color="#1f6b4a" emissive="#2c8a5f" emissiveIntensity={0.6} />
          </mesh>
          <pointLight position={[0, 1.05, 0]} intensity={2} distance={4} color="#ffcf8a" />
        </group>
      ))}
      {CHAIR_SPOTS.map(c => {
        const back = c.z > TABLES.reduce((n, t) => Math.abs(t.z - c.z) < Math.abs(n - c.z) ? t.z : n, 99) ? 0.24 : -0.24
        return (
          <group key={c.z} position={[c.x, 0, c.z]}>
            <Box p={[0, 0.46, 0]} s={[0.55, 0.07, 0.5]} c="#1f4d3a" />
            <Box p={[0, 0.82, back]} s={[0.55, 0.65, 0.06]} c="#1f4d3a" />
            {[-0.23, 0.23].flatMap(a => [-0.2, 0.2].map(b => <Box key={`${a}${b}`} p={[a, 0.22, b]} s={[0.05, 0.44, 0.05]} c="#3b2416" />))}
          </group>
        )
      })}
      {COLUMNS.map(c => <Box key={`${c.x}${c.z}`} p={[c.x, ROOM.height / 2, c.z]} s={[c.w, ROOM.height, c.d]} c="#d9d2c3" />)}
      {PLANTS.map(p => (
        <group key={`${p.x}${p.z}`} position={[p.x, 0, p.z]}>
          <mesh position={[0, 0.3, 0]} castShadow><cylinderGeometry args={[0.38, 0.28, 0.6, 20]} /><meshStandardMaterial color="#8d8578" /></mesh>
          {[[0, 1, 0, 0.45], [0.2, 1.35, 0.1, 0.3], [-0.18, 1.45, -0.1, 0.28]].map(([x, y, z, r], i) => (
            <mesh key={i} position={[x, y, z]} castShadow><icosahedronGeometry args={[r, 2]} /><meshStandardMaterial color="#35603a" flatShading /></mesh>
          ))}
        </group>
      ))}
    </>
  )
}
