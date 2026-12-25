export const TOUCH = matchMedia('(pointer: coarse)').matches
/** Written by the on-screen controls, read by the player every frame. */
export const touch = { active: false, moveX: 0, moveY: 0, lookX: 0, lookY: 0 }
