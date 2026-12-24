const TREES = [-1, 1].flatMap(side => Array.from({ length: 9 }, (_, i) =>
  ({ x: side * (16 + (i % 3) * 2.5), z: -20 + i * 5, s: 0.8 + (i % 4) * 0.15 })))

export default function Outdoors() {
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.05}>
        <planeGeometry args={[90, 70]} /><meshStandardMaterial color="#6d8f4e" />
      </mesh>
      {TREES.map(t => (
        <group key={`${t.x}${t.z}`} position={[t.x, 0, t.z]} scale={t.s}>
          <mesh position-y={1.2}><cylinderGeometry args={[0.18, 0.28, 2.4, 7]} /><meshStandardMaterial color="#5a3d26" /></mesh>
          <mesh position-y={3.3}><icosahedronGeometry args={[1.6, 1]} /><meshStandardMaterial color="#3f6b3a" flatShading /></mesh>
        </group>
      ))}
    </>
  )
}
