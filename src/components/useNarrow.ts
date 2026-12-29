import { useLayoutEffect, useRef, useState } from 'react'

/**
 * True while an element has less space than the limit, in px. It looks at the element
 * and not at the window, so it also works in a narrow column on a wide screen.
 */
export function useNarrow<T extends HTMLElement>(limit: number) {
  const ref = useRef<T>(null)
  const [isNarrow, setIsNarrow] = useState(false)

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const measure = () => {
      const { width } = element.getBoundingClientRect()
      // 0 means it is hidden, such as in a closed Accordion.
      if (width > 0) setIsNarrow(width < limit)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [limit])

  return { ref, isNarrow }
}
