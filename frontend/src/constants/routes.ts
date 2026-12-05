export const APP_ROUTES = {
  HOME: '/',
  PRODUCTS: '/products',
  LOGIN: '/login',
  REGISTER: '/register',
  CART: '/cart',
  ORDERS: '/orders',
  ORDER_DETAIL: '/orders/:id',
  getOrderDetailPath: (id: string) => `/orders/${id}`,
  UNAUTHORIZED: '/401',
  FORBIDDEN: '/403',
  NOT_FOUND: '/404',
  SERVER_ERROR: '/500',
} as const;
