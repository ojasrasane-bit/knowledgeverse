type V = [number, number, number]
export default function Box({ p, s, c }: { p: V; s: V; c: string }) {
  return (
    <mesh position={p} castShadow receiveShadow>
      <boxGeometry args={s} /><meshStandardMaterial color={c} roughness={0.65} />
    </mesh>
  )
}
