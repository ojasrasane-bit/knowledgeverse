import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { PointerLockControls } from '@react-three/drei'
import Library from './world/Library'
import Player from './game/Player'
import Menus, { type Screen } from './ui/Menus'
import ShelfProximity from './interaction/ShelfProximity'
import BookshelfPanel from './ui/BookshelfPanel'
import { TOUCH, touch } from './game/touch'
import TouchControls from './ui/TouchControls'
import { pageSound, startSound } from './audio/sound'
import SearchPanel, { place, type Target } from './ui/SearchPanel'
import Waypoint from './world/Waypoint'
import { useCatalogue } from './api/catalogue'
import { EYE_HEIGHT, SPAWN } from './world/layout'

/** Reports ready after a few rendered frames, so shaders and textures are uploaded. */
function Ready({ onReady }: { onReady: () => void }) {
  const frames = useRef(0)
  useFrame(({ gl }) => {
    if (++frames.current !== 3) return
    // Nothing that casts a shadow moves, so render the shadow map once and reuse it.
    gl.shadowMap.autoUpdate = false
    onReady()
  })
  return null
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('loading')
  const controls = useRef<any>(null)
  const [near, setNear] = useState<string | null>(null)

  const { catalogue, error, reload } = useCatalogue()

  const [target, setTarget] = useState<Target | null>(null)

  const close = () => { setScreen(TOUCH ? 'playing' : 'paused'); controls.current?.lock() }
  touch.active = TOUCH && screen === 'playing'
  const openShelf = () => { if (near && catalogue[near]) { reload(); pageSound(); setScreen('shelf'); document.exitPointerLock?.() } }
  const openSearch = () => { reload(); setScreen('search'); document.exitPointerLock?.() }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return
      if (screen === 'playing' && e.code === 'KeyF') { e.preventDefault(); openSearch() }
      else if (screen === 'search' && e.code === 'Escape') setScreen('paused')
      else if (screen === 'playing' && e.code === 'KeyC') setTarget(null)
      else if (screen === 'playing' && e.code === 'KeyE') openShelf()
      else if (screen === 'shelf' && e.code === 'KeyE') close()
      else if (screen === 'shelf' && e.code === 'Escape') setScreen('paused')
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [screen, near, catalogue, reload])

  return (
    <>
      <Canvas shadows dpr={TOUCH ? 1 : [1, 1.5]} camera={{ fov: 70, position: [SPAWN[0], EYE_HEIGHT, SPAWN[1]] }}>
        <Library />
        <Player />
        {target && <Waypoint shelfId={target.shelfId} />}
        <ShelfProximity onChange={setNear} />
        {!TOUCH && <PointerLockControls ref={controls} selector="#no-auto-lock"
          onLock={() => setScreen('playing')} onUnlock={() => setScreen(s => s === 'shelf' || s === 'search' ? s : 'paused')} />}
        <Ready onReady={() => setScreen('menu')} />
      </Canvas>
      {screen !== 'shelf' && screen !== 'search' && <Menus screen={screen} onEnter={() => { startSound(); if (TOUCH) setScreen('playing'); else controls.current?.lock() }} />}
      {!TOUCH && screen === 'playing' && near && catalogue[near] && (
        <p className="pointer-events-none fixed inset-x-0 bottom-16 mx-auto w-fit rounded-sm bg-[#14211c]/85 px-5 py-3 text-center text-[#f3ead7]">
          Press E to Explore Bookshelf<br /><span className="text-sm text-[#c99a4b]">{catalogue[near].category}</span>
        </p>
      )}
      {TOUCH && screen === 'playing' && <TouchControls onSearch={openSearch} onMenu={() => setScreen('paused')}
        onExplore={near && catalogue[near] ? openShelf : undefined} />}
      {screen === 'shelf' && near && <BookshelfPanel key={near} shelf={catalogue[near]} initialId={target?.bookId}
        onClose={() => { if (target?.shelfId === near) setTarget(null); close() }} />}
      {screen === 'search' && <SearchPanel catalogue={catalogue} onClose={close} onFind={t => { setTarget(t); close() }} />}
      {screen === 'playing' && target && (
        <p className="pointer-events-none fixed inset-x-0 top-4 mx-auto w-fit max-w-lg rounded-sm bg-[#14211c]/85 px-4 py-2 text-center text-[#f3ead7]">
          Follow the orange marker to {target.title}<br /><span className="text-sm">{place(target.shelfId)}. Press C to cancel.</span>
        </p>
      )}
      {error && <p className="fixed inset-x-0 top-4 z-20 mx-auto w-fit rounded-sm bg-[#6e2b2b] px-4 py-2 text-white">
        Can’t load books. Start the backend, then <button className="underline" onClick={reload}>try again</button>.
      </p>}
    </>
  )
}
