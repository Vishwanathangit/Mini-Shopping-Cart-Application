import { ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { APP_ROUTES } from '@/constants/routes';

export function Footer() {
  return (
    <footer className="border-t border-border bg-card py-6">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <ShoppingBag className="size-3.5 text-primary" />
          <p>© {new Date().getFullYear()} CartCraft. All rights reserved.</p>
        </div>
        <nav aria-label="Footer navigation" className="flex items-center gap-4">
          <Link
            to={APP_ROUTES.PRODUCTS}
            className="transition-colors hover:text-foreground"
          >
            Products
          </Link>
          <Link
            to={APP_ROUTES.CART}
            className="transition-colors hover:text-foreground"
          >
            Cart
          </Link>
          <Link
            to={APP_ROUTES.ORDERS}
            className="transition-colors hover:text-foreground"
          >
            Orders
          </Link>
        </nav>
      </div>
    </footer>
  );
}
