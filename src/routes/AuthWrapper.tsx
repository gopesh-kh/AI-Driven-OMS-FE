import { type ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { ROUTES } from '../constants/routes'

interface AuthWrapperProps {
  isAuthenticated: boolean
  children: ReactNode
}

export function AuthWrapper({ isAuthenticated, children }: AuthWrapperProps) {
  return isAuthenticated ? <>{children}</> : <Navigate to={ROUTES.home} replace />
}
