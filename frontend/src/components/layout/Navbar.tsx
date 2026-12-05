import { useState } from 'react';
import {
  LogOut,
  Menu,
  Moon,
  Package,
  ShoppingBag,
  ShoppingCart,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useTheme } from '@/components/common/theme-context';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { APP_ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth.store';
import { useCartStore } from '@/stores/cart.store';
import { parseApiError } from '@/utils/error-handler';

export function Navbar() {
  const navigate = useNavigate();
  const { resolvedTheme, setTheme } = useTheme();
  const { user, isAuthenticated, logout } = useAuthStore();
  const itemCount = useCartStore((state) => state.itemCount);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async (): Promise<void> => {
    try {
      await logout();
      setMobileMenuOpen(false);
      toast.success('Logged out successfully');
      navigate(APP_ROUTES.LOGIN);
    } catch (error) {
      const parsed = parseApiError(error);
      toast.error(parsed.message);
    }
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
      isActive
        ? 'bg-accent text-accent-foreground'
        : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'
    );

  const mobileNavLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'flex min-h-11 items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
      isActive
        ? 'bg-accent text-accent-foreground'
        : 'text-foreground hover:bg-accent/60'
    );

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link
            to={APP_ROUTES.PRODUCTS}
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-foreground transition-opacity hover:opacity-90"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
              <ShoppingBag className="size-4" />
            </span>
            <span>CartCraft</span>
          </Link>

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-1 md:flex"
          >
            <NavLink to={APP_ROUTES.PRODUCTS} className={navLinkClass}>
              Products
            </NavLink>
            <NavLink to={APP_ROUTES.CART} className={navLinkClass}>
              <ShoppingCart className="size-4" />
              <span>Cart</span>
              {isAuthenticated && itemCount > 0 ? (
                <Badge
                  variant="default"
                  className="ml-0.5 min-w-5 justify-center px-1.5 py-0 text-[11px]"
                >
                  {itemCount}
                </Badge>
              ) : null}
            </NavLink>
            {isAuthenticated ? (
              <NavLink to={APP_ROUTES.ORDERS} className={navLinkClass}>
                <Package className="size-4" />
                <span>Orders</span>
              </NavLink>
            ) : null}
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Toggle theme"
            onClick={() =>
              setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
            }
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="size-4" />
            ) : (
              <Moon className="size-4" />
            )}
          </Button>

          <Link to={APP_ROUTES.CART} className="md:hidden">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Shopping cart"
              className="relative"
            >
              <ShoppingCart className="size-4" />
              {isAuthenticated && itemCount > 0 ? (
                <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                  {itemCount}
                </span>
              ) : null}
            </Button>
          </Link>

          <div className="hidden md:flex md:items-center md:gap-2">
            {isAuthenticated && user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    <UserIcon className="size-4 text-muted-foreground" />
                    <span className="max-w-[140px] truncate">{user.name}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-0.5">
                      <p className="text-sm font-medium text-foreground">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => navigate(APP_ROUTES.PRODUCTS)}
                  >
                    <ShoppingBag className="size-4" />
                    Products
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate(APP_ROUTES.CART)}>
                    <ShoppingCart className="size-4" />
                    Cart ({itemCount})
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate(APP_ROUTES.ORDERS)}>
                    <Package className="size-4" />
                    Order History
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => void handleLogout()}
                  >
                    <LogOut className="size-4" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Button variant="ghost" asChild>
                  <Link to={APP_ROUTES.LOGIN}>Log in</Link>
                </Button>
                <Button asChild>
                  <Link to={APP_ROUTES.REGISTER}>Register</Link>
                </Button>
              </>
            )}
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="size-5" />
            ) : (
              <Menu className="size-5" />
            )}
          </Button>
        </div>
      </div>

      {mobileMenuOpen ? (
        <div className="border-t border-border bg-card px-4 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            <NavLink
              to={APP_ROUTES.PRODUCTS}
              className={mobileNavLinkClass}
              onClick={() => setMobileMenuOpen(false)}
            >
              <span className="flex items-center gap-2.5">
                <ShoppingBag className="size-4" />
                Products
              </span>
            </NavLink>

            <NavLink
              to={APP_ROUTES.CART}
              className={mobileNavLinkClass}
              onClick={() => setMobileMenuOpen(false)}
            >
              <span className="flex items-center gap-2.5">
                <ShoppingCart className="size-4" />
                Cart
              </span>
              {isAuthenticated && itemCount > 0 ? (
                <Badge variant="default">{itemCount}</Badge>
              ) : null}
            </NavLink>

            {isAuthenticated ? (
              <NavLink
                to={APP_ROUTES.ORDERS}
                className={mobileNavLinkClass}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="flex items-center gap-2.5">
                  <Package className="size-4" />
                  Orders
                </span>
              </NavLink>
            ) : null}
          </nav>

          <div className="mt-4 border-t border-border pt-4">
            {isAuthenticated && user ? (
              <div className="space-y-3">
                <div className="px-3">
                  <p className="text-sm font-semibold text-foreground">
                    {user.name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>
                </div>
                <Button
                  variant="outline"
                  className="w-full justify-start text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => void handleLogout()}
                >
                  <LogOut className="size-4" />
                  Log out
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  className="w-full"
                  asChild
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Link to={APP_ROUTES.LOGIN}>Log in</Link>
                </Button>
                <Button
                  className="w-full"
                  asChild
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Link to={APP_ROUTES.REGISTER}>Register</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
