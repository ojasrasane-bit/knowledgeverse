import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'

export function plankTexture(repeatX: number, repeatY: number) {
  const c = document.createElement('canvas'); c.width = c.height = 512
  const g = c.getContext('2d')!
  for (let i = 0; i < 8; i++) {
    g.fillStyle = `hsl(28 42% ${30 + Math.random() * 10}%)`; g.fillRect(i * 64, 0, 64, 512)
    g.fillStyle = 'rgba(30,15,5,.18)'
    for (let j = 0; j < 40; j++) g.fillRect(i * 64 + Math.random() * 62, Math.random() * 512, 1, 20 + Math.random() * 90)
    g.fillStyle = 'rgba(20,10,4,.6)'; g.fillRect(i * 64, 0, 2, 512); g.fillRect(i * 64, Math.random() * 500, 64, 2)
  }
  const t = new CanvasTexture(c)
  t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(repeatX, repeatY); t.colorSpace = SRGBColorSpace; t.anisotropy = 8
  return t
}
