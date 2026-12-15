
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import AdminApp from './AdminApp'
import { ToastProvider } from './components/ui/ToastProvider'
import { InternalAuthProvider } from './context/internal-auth/InternalAuthContext'

import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <InternalAuthProvider>
          <AdminApp />
        </InternalAuthProvider>
      </ToastProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
