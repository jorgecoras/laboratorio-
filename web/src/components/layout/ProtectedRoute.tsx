import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.store';

type ProtectedRouteProps = {
  role: 'admin' | 'cliente';
};

export const ProtectedRoute = ({ role }: ProtectedRouteProps) => {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated || !user) return <Navigate to="/login" replace />;
  const userRole = user.tipo === 'cliente' ? 'cliente' : 'admin';
  if (userRole !== role) {
    return <Navigate to={userRole === 'cliente' ? '/portal-cliente' : '/dashboard'} replace />;
  }
  return <Outlet />;
};
