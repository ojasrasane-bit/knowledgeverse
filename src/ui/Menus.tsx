import { TOUCH } from '../game/touch'
export type Screen = 'loading' | 'menu' | 'playing' | 'paused' | 'shelf' | 'search'

export default function Menus({ screen, onEnter }: { screen: Screen; onEnter: () => void }) {
  if (screen === 'playing')
    return <div className="pointer-events-none fixed left-1/2 top-1/2 size-1.5 -translate-1/2 rounded-full bg-white/80" />
  const paused = screen === 'paused'
  return (
    <div className={`fixed inset-0 flex items-end p-8 sm:items-center sm:p-20 text-[#f3ead7] ${screen === 'loading' ? 'bg-[#14211c]' : 'bg-gradient-to-r from-[#14211c] via-[#14211c]/70 to-transparent'}`}>
      <div className="max-w-md">
        <h1 className="text-5xl">{paused ? 'Paused' : 'Knowledgeverse'}</h1>
        <p className="mt-4 text-lg text-[#f3ead7]/80">
          {screen === 'loading' ? 'Lighting the lamps…' : 'A quiet library you can walk through.'}
        </p>
        {screen !== 'loading' && (
          <>
            <button onClick={onEnter} className="mt-8 rounded-sm bg-[#c99a4b] px-6 py-3 font-semibold text-[#14211c] hover:bg-[#dfb56a] focus-visible:outline-2 focus-visible:outline-white">
              {paused ? 'Resume' : 'Enter the library'}
            </button>
            <a href="#add" target="_blank" className="ml-4 underline">Add a book</a>
            <p className="mt-8 text-sm leading-7 text-[#f3ead7]/70">
              {TOUCH ? 'Drag on the left to walk and on the right to look around.' : 'W A S D to move, mouse to look, Shift to sprint, E to open a shelf, F to search, M to mute, Esc to pause.'}</p>
          </>
        )}
      </div>
    </div>
  )
}
