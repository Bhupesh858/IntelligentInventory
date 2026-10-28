import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './config/api.js'
import './index.css'
import App from './App.jsx'
import { Analytics } from '@vercel/analytics/react'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    <Analytics />
  </StrictMode>,
)
