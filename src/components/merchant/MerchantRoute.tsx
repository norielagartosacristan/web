import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/auth/AuthContext'

interface MerchantRouteProps {
  children: ReactNode
}

export default function MerchantRoute({
  children,
}: MerchantRouteProps) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading merchant account...
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  const hasMerchantAccess =
    user.role === 'MERCHANT' ||
    (user.role === 'CUSTOMER' && user.merchant?.isVerified === true)

  if (!hasMerchantAccess) {
    return <Navigate to="/account" replace />
  }

  return <>{children}</>
}