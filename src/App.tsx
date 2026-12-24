import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { PointerLockControls } from '@react-three/drei'
import Library from './world/Library'
import Player from './game/Player'
import Menus, { type Screen } from './ui/Menus'
import ShelfProximity from './interaction/ShelfProximity'
import BookshelfPanel from './ui/BookshelfPanel'
import { useCatalogue } from './api/catalogue'
import { EYE_HEIGHT, SPAWN } from './world/layout'

/** Reports ready after a few rendered frames, so shaders and textures are uploaded. */
function Ready({ onReady }: { onReady: () => void }) {
  const frames = useRef(0)
  useFrame(() => { if (++frames.current === 3) onReady() })
  return null
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('loading')
  const controls = useRef<any>(null)
  const [near, setNear] = useState<string | null>(null)

  const { catalogue, error, reload } = useCatalogue()

  const close = () => { setScreen('paused'); controls.current?.lock() }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return
      if (screen === 'playing' && e.code === 'KeyE' && near && catalogue[near]) { reload(); setScreen('shelf'); document.exitPointerLock() }
      else if (screen === 'shelf' && e.code === 'KeyE') close()
      else if (screen === 'shelf' && e.code === 'Escape') setScreen('paused')
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [screen, near, catalogue, reload])

  return (
    <>
      <Canvas shadows dpr={[1, 1.5]} camera={{ fov: 70, position: [SPAWN[0], EYE_HEIGHT, SPAWN[1]] }}>
        <Library />
        <Player />
        <ShelfProximity onChange={setNear} />
        <PointerLockControls ref={controls} selector="#no-auto-lock"
          onLock={() => setScreen('playing')} onUnlock={() => setScreen(s => s === 'shelf' ? s : 'paused')} />
        <Ready onReady={() => setScreen('menu')} />
      </Canvas>
      {screen !== 'shelf' && <Menus screen={screen} onEnter={() => controls.current?.lock()} />}
      {screen === 'playing' && near && catalogue[near] && (
        <p className="pointer-events-none fixed inset-x-0 bottom-16 mx-auto w-fit rounded-sm bg-[#14211c]/85 px-5 py-3 text-center text-[#f3ead7]">
          Press E to Explore Bookshelf<br /><span className="text-sm text-[#c99a4b]">{catalogue[near].category}</span>
        </p>
      )}
      {screen === 'shelf' && near && <BookshelfPanel key={near} shelf={catalogue[near]} onClose={close} />}
      {error && <p className="fixed inset-x-0 top-4 z-20 mx-auto w-fit rounded-sm bg-[#6e2b2b] px-4 py-2 text-white">
        Can’t load books. Start the backend, then <button className="underline" onClick={reload}>try again</button>.
      </p>}
    </>
  )
}
