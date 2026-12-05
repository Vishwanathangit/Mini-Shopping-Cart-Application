import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { LoadingState } from '@/components/common/LoadingState';
import { APP_ROUTES } from '@/constants/routes';
import { AuthLayout } from '@/layouts/AuthLayout';
import { MainLayout } from '@/layouts/MainLayout';
import { GuestRoute } from '@/routes/GuestRoute';
import { ProtectedRoute } from '@/routes/ProtectedRoute';

const ProductsPage = lazy(() =>
  import('@/pages/products/ProductsPage').then((m) => ({
    default: m.ProductsPage,
  }))
);
const CartPage = lazy(() =>
  import('@/pages/cart/CartPage').then((m) => ({ default: m.CartPage }))
);
const OrdersPage = lazy(() =>
  import('@/pages/orders/OrdersPage').then((m) => ({ default: m.OrdersPage }))
);
const OrderDetailPage = lazy(() =>
  import('@/pages/orders/OrderDetailPage').then((m) => ({
    default: m.OrderDetailPage,
  }))
);
const LoginPage = lazy(() =>
  import('@/pages/auth/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('@/pages/auth/RegisterPage').then((m) => ({
    default: m.RegisterPage,
  }))
);
const UnauthorizedPage = lazy(() =>
  import('@/pages/errors/ErrorPage').then((m) => ({
    default: m.UnauthorizedPage,
  }))
);
const ForbiddenPage = lazy(() =>
  import('@/pages/errors/ErrorPage').then((m) => ({
    default: m.ForbiddenPage,
  }))
);
const NotFoundPage = lazy(() =>
  import('@/pages/errors/ErrorPage').then((m) => ({
    default: m.NotFoundPage,
  }))
);
const ServerErrorPage = lazy(() =>
  import('@/pages/errors/ErrorPage').then((m) => ({
    default: m.ServerErrorPage,
  }))
);

export function AppRouter() {
  return (
    <Suspense fallback={<LoadingState label="Loading page..." />}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route
            path={APP_ROUTES.HOME}
            element={<Navigate to={APP_ROUTES.PRODUCTS} replace />}
          />
          <Route path={APP_ROUTES.PRODUCTS} element={<ProductsPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path={APP_ROUTES.CART} element={<CartPage />} />
            <Route path={APP_ROUTES.ORDERS} element={<OrdersPage />} />
            <Route path={APP_ROUTES.ORDER_DETAIL} element={<OrderDetailPage />} />
          </Route>

          <Route path={APP_ROUTES.UNAUTHORIZED} element={<UnauthorizedPage />} />
          <Route path={APP_ROUTES.FORBIDDEN} element={<ForbiddenPage />} />
          <Route path={APP_ROUTES.NOT_FOUND} element={<NotFoundPage />} />
          <Route path={APP_ROUTES.SERVER_ERROR} element={<ServerErrorPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route element={<GuestRoute />}>
          <Route element={<AuthLayout />}>
            <Route path={APP_ROUTES.LOGIN} element={<LoginPage />} />
            <Route path={APP_ROUTES.REGISTER} element={<RegisterPage />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
