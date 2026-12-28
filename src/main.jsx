import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/vendor/normalize.css'
import '@/vendor/fonts.css'
import './index.css'
import { authApi } from '@/api'
import { AuthProvider } from '@/contexts/AuthProvider'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider authApi={authApi}>
      <App />
    </AuthProvider>
  </StrictMode>,
)