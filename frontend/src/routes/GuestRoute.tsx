import { Navigate, Outlet } from 'react-router-dom';
import { LoadingState } from '@/components/common/LoadingState';
import { APP_ROUTES } from '@/constants/routes';
import { useAuthStore } from '@/stores/auth.store';

export function GuestRoute() {
  const { isAuthenticated, isInitializing } = useAuthStore();

  if (isInitializing) {
    return <LoadingState label="Loading..." />;
  }

  if (isAuthenticated) {
    return <Navigate to={APP_ROUTES.PRODUCTS} replace />;
  }

  return <Outlet />;
}
