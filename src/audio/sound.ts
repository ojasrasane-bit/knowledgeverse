// All sound is synthesised, so there are no audio files to license.
let ctx: AudioContext | undefined, master: GainNode, noise: AudioBuffer
let muted = false

/** Must be called from a click: browsers block audio before a user gesture. */
export function startSound() {
  if (ctx) { ctx.resume(); return }
  ctx = new AudioContext()
  master = ctx.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ctx.destination)
  for (const hz of [130.8, 196, 261.6, 329.6]) {
    const o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), depth = ctx.createGain()
    o.frequency.value = hz; g.gain.value = 0.012
    lfo.frequency.value = 0.03 + Math.random() * 0.06; depth.gain.value = 0.009
    lfo.connect(depth).connect(g.gain); o.connect(g).connect(master); o.start(); lfo.start()
  }
  noise = ctx.createBuffer(1, ctx.sampleRate * 0.12, ctx.sampleRate)
  noise.getChannelData(0).forEach((_, i, d) => { d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3 })
}

function burst(hz: number, volume: number) {
  if (!ctx) return
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain()
  s.buffer = noise; f.type = 'lowpass'; f.frequency.value = hz; g.gain.value = volume
  s.connect(f).connect(g).connect(master); s.start()
}
export const footstep = () => burst(350 + Math.random() * 150, 0.35)
export const pageSound = () => burst(3000, 0.12)

addEventListener('keydown', e => {
  if (e.code !== 'KeyM' || e.repeat || e.target instanceof HTMLInputElement) return
  muted = !muted
  if (ctx) master.gain.value = muted ? 0 : 1
})
