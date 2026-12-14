import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ role }: { role?: 'BUYER' | 'SELLER' }) {
  const { user } = useAuth(); const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (role && user.role !== role) return <Navigate to={user.role === 'SELLER' ? '/seller' : '/buyer'} replace />;
  return <Outlet />;
}
