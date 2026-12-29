import { createContext } from 'react'

interface RadioContextValue {
  name: string
  value: string | undefined
  onSelect: (value: string) => void
}

export const RadioContext = createContext<RadioContextValue | null>(null)
