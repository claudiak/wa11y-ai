import { useSyncExternalStore } from 'react'

// The keyboard of a phone makes only the visual viewport smaller.
const subscribe = (onChange: () => void) => {
  const target = window.visualViewport ?? window
  target.addEventListener('resize', onChange)
  return () => target.removeEventListener('resize', onChange)
}

function getRoom() {
  const { height, scale } = window.visualViewport ?? { height: window.innerHeight, scale: 1 }
  // Pinching to zoom changes the height too, but not the room on the page.
  const room = height * scale
  return room >= 600 ? 'big' : room >= 480 ? 'small' : room >= 360 ? 'head' : 'none'
}

/** How much of Ally fits in the height of the screen. */
export const useRoom = () => useSyncExternalStore(subscribe, getRoom, () => 'small' as const)
