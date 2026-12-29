import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore, type Rol } from '@/store/authStore';
import { ROUTES } from './routes.config';

interface ProtectedRouteProps {
  allowedRoles?: Rol[];
}

export default function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated || !user) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  if (user.requiereCambioClave) {
    return <Navigate to={ROUTES.CONFIGURE_CREDENTIALS} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={ROUTES.UNAUTHORIZED} replace />;
  }

  return <Outlet />;
}