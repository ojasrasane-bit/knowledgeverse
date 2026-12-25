import { useEffect, useRef, type PointerEvent } from 'react'
import { touch } from '../game/touch'

type Finger = { x: number; y: number; move: boolean }

export default function TouchControls({ onExplore, onSearch, onMenu }: {
  onExplore?: () => void; onSearch: () => void; onMenu: () => void
}) {
  const fingers = useRef(new Map<number, Finger>())
  const stop = () => { touch.moveX = touch.moveY = 0 }
  useEffect(() => stop, [])

  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY, move: e.clientX < innerWidth / 2 })
  }
  const drag = (e: PointerEvent) => {
    const f = fingers.current.get(e.pointerId)
    if (!f) return
    const dx = e.clientX - f.x, dy = e.clientY - f.y
    if (f.move) {
      // Left thumb: distance from where it first landed sets the direction.
      const far = Math.hypot(dx, dy) > 12
      touch.moveX = far ? dx : 0; touch.moveY = far ? -dy : 0
    } else {
      touch.lookX += dx; touch.lookY += dy; f.x = e.clientX; f.y = e.clientY
    }
  }
  const up = (e: PointerEvent) => {
    if (fingers.current.get(e.pointerId)?.move) stop()
    fingers.current.delete(e.pointerId)
  }
  const btn = 'rounded-sm bg-[#14211c]/85 px-4 py-3 text-[#f3ead7]'
  return (
    <>
      <div className="fixed inset-0 touch-none select-none" onPointerDown={down} onPointerMove={drag} onPointerUp={up} onPointerCancel={up} />
      <div className="fixed bottom-4 right-4 flex gap-2">
        <button className={btn} onClick={onSearch}>Search</button>
        <button className={btn} onClick={onMenu}>Menu</button>
      </div>
      {onExplore && <button onClick={onExplore} className="fixed inset-x-0 bottom-24 mx-auto w-fit rounded-sm bg-[#c99a4b] px-5 py-3 font-semibold text-[#14211c]">Explore bookshelf</button>}
    </>
  )
}
