import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ImageSearchProvider } from './contexts/manal/ImageSearchProvider'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ImageSearchProvider>
      <App />
    </ImageSearchProvider>
  </StrictMode>,
)
