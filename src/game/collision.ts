import { COLLIDERS, ROOM } from '../world/layout'
const RADIUS = 0.35

export function blocked(x: number, z: number) {
  if (Math.abs(x) > ROOM.width / 2 - RADIUS || Math.abs(z) > ROOM.depth / 2 - RADIUS) return true
  return COLLIDERS.some(c => Math.abs(x - c.x) < c.w / 2 + RADIUS && Math.abs(z - c.z) < c.d / 2 + RADIUS)
}
