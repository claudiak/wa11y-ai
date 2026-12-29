import { useSyncExternalStore } from 'react'

const phone = '(width < 600px)'
const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(phone)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

/** True on small screens, and when people zoom in a lot. */
export function usePhone() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(phone).matches,
    () => false,
  )
}
