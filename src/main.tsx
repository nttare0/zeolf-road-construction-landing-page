import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { inkIfShellMissedIt } from './lib/blinds-shell'

// Before React paints anything: if the document in hand is an older shell that
// never inked the curtain, ink it now so the opening still plays. A no-op on a
// current shell.
inkIfShellMissedIt()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
