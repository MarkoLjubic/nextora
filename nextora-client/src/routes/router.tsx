import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ProtectedRoute } from '../components/feature/auth/ProtectedRoute'
import { Layout } from '../components/feature/shell/Layout'
import { AuthPage } from '../features/auth/AuthPage'
import { ResetPasswordPage } from '../features/auth/ResetPasswordPage'
import { ApplicationsPage } from '../pages/ApplicationsPage'
import { ApplicationDetailPage } from '../pages/ApplicationDetailPage'
import { ProfilePage } from '../pages/ProfilePage'
import { NotFoundPage } from '../pages/NotFoundPage'

export const router = createBrowserRouter([
  // Public routes
  // Both render the same card; the segmented control switches between them,
  // so a deep link and the browser's back button both behave.
  { path: '/login', element: <AuthPage /> },
  { path: '/register', element: <AuthPage /> },
  // Where the mailed link lands, with ?token= on it.
  { path: '/reset-password', element: <ResetPasswordPage /> },

  // Protected routes – an unauthenticated visitor is sent to /login
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <Layout />,
        children: [
          { path: '/', element: <Navigate to="/applications" replace /> },
          { path: '/applications', element: <ApplicationsPage /> },
          { path: '/applications/:id', element: <ApplicationDetailPage /> },
          { path: '/profile', element: <ProfilePage /> },
        ],
      },
    ],
  },

  { path: '*', element: <NotFoundPage /> },
])
