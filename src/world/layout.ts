/** Single source of truth for placement: rendering and collision both read it. */
export const ROOM = { width: 24, depth: 36, height: 7 }
export const EYE_HEIGHT = 1.7
export const SPAWN: [number, number] = [0, 15]

export const SHELVES = [-12, -7, -2, 3].flatMap((z, row) =>
  [-7, 7].map((x, side) => ({ id: `shelf-${side ? 'east' : 'west'}-${row + 1}`, x, z, w: 6, d: 0.8 })))
export const TABLES = [-9, -1, 7].map(z => ({ x: 0, z, w: 2.2, d: 1.2 }))
export const COLUMNS = [-15, -4.5, 10].flatMap(z => [-3.4, 3.4].map(x => ({ x, z, w: 0.6, d: 0.6 })))
export const PLANTS = [-10.8, 10.8].flatMap(x => [-16.5, 8, 16.5].map(z => ({ x, z, w: 0.9, d: 0.9 })))
const CHAIRS = TABLES.flatMap(t => [-1, 1].map(s => ({ x: t.x, z: t.z + s, w: 0.6, d: 0.55 })))
export const CHAIR_SPOTS = CHAIRS
export const COLLIDERS = [...SHELVES, ...TABLES, ...COLUMNS, ...PLANTS, ...CHAIRS]
