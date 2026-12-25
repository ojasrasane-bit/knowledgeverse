import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Vector3 } from 'three'
import { useKeyboard } from './useKeyboard'
import { touch } from './touch'
import { footstep } from '../audio/sound'
import { blocked } from './collision'

const UP = new Vector3(0, 1, 0)

export default function Player() {
  const keys = useKeyboard()
  const velocity = useRef(new Vector3())
  const forward = useRef(new Vector3()), right = useRef(new Vector3()), wish = useRef(new Vector3())

  const stride = useRef(0)

  useFrame(({ camera }, rawDelta) => {
    if (!document.pointerLockElement && !touch.active) { velocity.current.set(0, 0, 0); return }
    if (touch.lookX || touch.lookY) {
      camera.rotation.order = 'YXZ'
      camera.rotation.y -= touch.lookX * 0.005
      camera.rotation.x = Math.max(-1.2, Math.min(1.2, camera.rotation.x - touch.lookY * 0.005))
      touch.lookX = touch.lookY = 0
    }
    const delta = Math.min(rawDelta, 0.05)
    const k = keys.current
    const axis = (a: string, b: string) => Number(k.has(a)) - Number(k.has(b))
    camera.getWorldDirection(forward.current).setY(0).normalize()
    right.current.crossVectors(forward.current, UP)
    const speed = k.has('ShiftLeft') || k.has('ShiftRight') ? 6.5 : 3.5
    wish.current.set(0, 0, 0)
      .addScaledVector(forward.current, axis('KeyW', 'KeyS') + Math.sign(Math.round(touch.moveY / 30)))
      .addScaledVector(right.current, axis('KeyD', 'KeyA') + Math.sign(Math.round(touch.moveX / 30)))
      .normalize().multiplyScalar(speed)
    velocity.current.lerp(wish.current, 1 - Math.exp(-10 * delta))
    // Each axis is resolved separately so the player slides along surfaces.
    const p = camera.position
    const oldX = p.x, oldZ = p.z
    const nx = p.x + velocity.current.x * delta
    if (!blocked(nx, p.z)) p.x = nx
    const nz = p.z + velocity.current.z * delta
    if (!blocked(p.x, nz)) p.z = nz
    stride.current += Math.hypot(p.x - oldX, p.z - oldZ)
    if (stride.current > 1.4) { stride.current = 0; footstep() }
  })
  return null
}
