/** Opens the Kitchen Sink as a page of its own: `npm run dev`, or the address in the README. */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { KitchenSink } from './kitchen-sink/KitchenSink'
import './styles/global.css'

const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <KitchenSink theme={isDark ? 'dark' : 'light'} />
  </StrictMode>,
)
