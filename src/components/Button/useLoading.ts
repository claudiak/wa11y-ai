import { useEffect, useRef, useState, type MouseEvent, type MouseEventHandler } from 'react'

interface LoadingOptions {
  loading: boolean
  resultMessage?: string
  onClick?: MouseEventHandler<HTMLButtonElement>
}

/**
 * Loading for every kind of button. The button keeps focus and ignores presses.
 * `announcement` belongs in a role="status" element: it says the button's name
 * when loading starts, and the result when loading ends.
 */
export function useLoading({ loading, resultMessage = '', onClick }: LoadingOptions) {
  const ref = useRef<HTMLButtonElement>(null)
  const wasLoading = useRef(false)
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    if (loading === wasLoading.current) return
    wasLoading.current = loading
    const button = ref.current
    const name = button?.getAttribute('aria-label') ?? button?.textContent ?? ''
    setAnnouncement(loading ? name : resultMessage)
  }, [loading, resultMessage])

  return {
    announcement,
    buttonProps: {
      ref,
      'data-loading': loading || undefined,
      onClick: (event: MouseEvent<HTMLButtonElement>) => {
        // preventDefault also stops a second form submit.
        if (loading) event.preventDefault()
        else onClick?.(event)
      },
    },
  }
}
