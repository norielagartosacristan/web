
import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'

import AdminApp from './AdminApp'
import { ToastProvider } from './components/ui/ToastProvider'
import { InternalAuthProvider } from './context/internal-auth/InternalAuthContext'

import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HashRouter>
      <ToastProvider>
        <InternalAuthProvider>
          <AdminApp />
        </InternalAuthProvider>
      </ToastProvider>
    </HashRouter>
  </React.StrictMode>,
)
