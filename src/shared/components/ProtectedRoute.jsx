import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/shared/context/AuthContext.jsx';

export default function ProtectedRoute({ allowedRoles = [], children }) {
  const { currentUser, ROLES, ROLE_DASHBOARD_ROUTES } = useAuth();
  const location = useLocation();

  if (!currentUser || !currentUser.role) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  if (
    allowedRoles.length > 0 &&
    !allowedRoles.includes(currentUser.role) &&
    currentUser.role !== ROLES.ADMIN
  ) {
    const target = ROLE_DASHBOARD_ROUTES[currentUser.role] || '/';
    return <Navigate to={target} replace />;
  }

  return children;
}
