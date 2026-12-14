
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import App from './App'
import { AuthProvider } from './context/auth/AuthContext'
import { CartProvider } from './context/CartContext'
import { ToastProvider } from './components/ui/ToastProvider'
import { InternalAuthProvider } from './context/internal-auth/InternalAuthContext'

import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <ToastProvider>
       <AuthProvider>
        <InternalAuthProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </InternalAuthProvider>
      </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  </React.StrictMode>,
)

