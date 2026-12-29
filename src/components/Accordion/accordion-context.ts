import { createContext } from 'react'

export const AccordionContext = createContext<{ headingLevel: 2 | 3 | 4 | 5 | 6 }>({
  headingLevel: 3,
})
