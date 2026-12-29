import { useCallback, useSyncExternalStore } from 'react'

function useMedia(media: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const query = window.matchMedia(media)
      query.addEventListener('change', onChange)
      return () => query.removeEventListener('change', onChange)
    },
    [media],
  )

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(media).matches,
    () => false,
  )
}

/** True under 600px, and when people zoom in a lot. */
export const usePhone = () => useMedia('(width < 600px)')

/**
 * True under 1024px. There the main links move to the Floating Menu, and the
 * Sidebar opens from the Menu button in the Header.
 */
export const useSmallScreen = () => useMedia('(width < 1024px)')
